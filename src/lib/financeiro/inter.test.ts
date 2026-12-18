import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { montarFechamento } from "./fechamento";
import { importarExtratoInter, lerExtratoInter, lerInter, quemDoInter, textoDoArquivo, tipoEntradaInter } from "./inter";

// Formato do CSV do Inter PJ; nomes e valores inventados (repositório público).
const CSV = `Extrato Conta Corrente
Conta ;000000
Período ;01/11/2026 a 30/11/2026
Saldo: ;1.288,69

Data Lançamento;Descrição;Valor;Saldo
07/11/2026;Pix enviado: "Cp :11111111-Professora Um";-1.600,00;-1.653,00
07/11/2026;Pix recebido: "Cp :19540550-C F CAICARA";1.250,00;-403,00
07/11/2026;Pix recebido: "Cp :22222222-Parente Do Dono";403,00;0,00
20/11/2026;Transferencia recebida: "745 1 37270249 GPBR PARTICIPACOES LTDA";519,75;519,75
23/11/2026;Pix enviado: "Cp :90400888-Dona Do Imovel";-5.791,37;-5.271,62
23/11/2026;Pix recebido: "Cp :90400888-TOTAL PASS PARTICIPACOES LTDA";10.331,61;5.059,99
24/11/2026;Pix enviado: "Cp :00000000-RECEITA FEDERAL";-356,62;4.703,37
25/11/2026;Pix recebido: "Cp :00000000-ALUNO TESTE";150,00;4.853,37
`;

describe("extrato do Inter", () => {
  it("lê data, quem, valor com milhar e saldo", () => {
    const { linhas, saldo } = lerExtratoInter(CSV);
    expect(linhas).toHaveLength(8);
    expect(linhas[0]).toMatchObject({ data: "2026-11-07", quem: "Professora Um", valor: -1600, saldo: -1653 });
    expect(linhas[3].quem).toBe("GPBR PARTICIPACOES LTDA");
    expect(saldo).toBe(1288.69);
  });

  it("recusa arquivo que não é o extrato", () => {
    expect(() => lerExtratoInter("a;b;c\n1;2;3")).toThrow();
  });

  it("quemDoInter tira o código do Pix", () => {
    expect(quemDoInter('Pix enviado: "Cp :24313102-Fulana de Tal"')).toBe("Fulana de Tal");
  });

  it("aceita arquivo salvo em Windows-1252", () => {
    const bytes = new Uint8Array([0x50, 0x65, 0x72, 0xed, 0x6f, 0x64, 0x6f]).buffer; // "Período" em latin1
    expect(textoDoArquivo(bytes)).toBe("Período");
  });

  it("separa as entradas", () => {
    expect(tipoEntradaInter("C F CAICARA SAO VICENTE LTDA")).toBe("interna");
    expect(tipoEntradaInter("TOTAL PASS PARTICIPACOES LTDA")).toBe("totalpass");
    expect(tipoEntradaInter("GPBR PARTICIPACOES LTDA")).toBe("wellhub");
    expect(tipoEntradaInter("Parente Do Dono", [{ contem: "parente do dono", categoria: "pessoal" }])).toBe("aporte");
    expect(tipoEntradaInter("ALUNO TESTE")).toBe("recebido");
  });

  it("importar duas vezes não duplica", async () => {
    process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), "inter-"));
    expect((await importarExtratoInter(CSV)).novas).toBe(8);
    expect((await importarExtratoInter(CSV)).novas).toBe(0);
    const d = await lerInter();
    expect(d.linhas).toHaveLength(8);
    expect(d.ate).toBe("2026-11-25");
    expect(d.saldo).toBe(1288.69);
  });
});

describe("Inter no fechamento", () => {
  const base = {
    mes: "2026-11",
    asaas: { pago: 5000, taxas: 100, taxaAntecipacao: 0, saidas: [] },
    lancamentos: [],
    depositos: {},
    previstoReferente: 10331.61,
    previstoDoMes: 9000,
    checkinsDoMes: 600,
    inter: lerExtratoInter(CSV).linhas,
    regras: [
      { contem: "dona do imovel", categoria: "aluguel" as const },
      { contem: "professora um", categoria: "equipe" as const },
      { contem: "parente do dono", categoria: "pessoal" as const },
    ],
  };

  it("TotalPass do extrato vira o depósito; Wellhub e Pix de aluno entram; Asaas e família não", () => {
    const f = montarFechamento(base);
    expect(f.totalpass.deposito).toMatchObject({ valor: 10331.61, data: "2026-11-23", em: "inter" });
    expect(f.totalpass.diferenca).toBe(0);
    expect(f.inter).toMatchObject({ wellhub: 519.75, recebido: 150, aportes: 403 });
    expect(f.entrou).toBe(5000 + 10331.61 + 519.75 + 150);
  });

  it("saídas do Inter entram por categoria", () => {
    const f = montarFechamento(base);
    const valor = (cat: string) => f.saidas.find((b) => b.categoria === cat)?.valor;
    expect(valor("aluguel")).toBe(5791.37);
    expect(valor("equipe")).toBe(1600);
    expect(valor("imposto")).toBe(356.62);
    expect(f.saiu).toBe(5791.37 + 1600 + 356.62 + 1500);
  });

  it("depósito digitado à mão vale por cima do extrato", () => {
    const f = montarFechamento({ ...base, depositos: { "2026-11": { valor: 10000, data: "2026-11-20", em: "x" } } });
    expect(f.totalpass.deposito?.valor).toBe(10000);
  });

  it("mês sem extrato do Inter fica null", () => {
    expect(montarFechamento({ ...base, mes: "2026-10" }).inter).toBeNull();
  });
});
