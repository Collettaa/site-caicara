import { describe, expect, it } from "vitest";
import { fechamentoCsv, mesVizinho, montarFechamento } from "@/lib/financeiro/fechamento";

describe("fechamento do mês", () => {
  const base = {
    mes: "2026-11",
    asaas: { pago: 1000, taxas: 30.5, taxaAntecipacao: 9.5 },
    lancamentos: [
      { data: "2026-11-03", tipo: "entrada" as const, forma: "dinheiro" as const, valor: 50 },
      { data: "2026-11-04", tipo: "entrada" as const, forma: "pix" as const, valor: 120 },
      { data: "2026-11-05", tipo: "saida" as const, forma: "pix" as const, valor: 999 },
      { data: "2026-10-30", tipo: "entrada" as const, forma: "dinheiro" as const, valor: 70 },
    ],
    depositos: { "2026-11": { valor: 10300, data: "2026-11-20", em: "x" } },
    previstoReferente: 10331.61,
    previstoDoMes: 9367.9,
    checkinsDoMes: 605,
  };

  it("soma Asaas, balcão e o depósito da TotalPass que caiu; check-in do mês fica fora", () => {
    const f = montarFechamento(base);
    expect(f.balcao).toEqual({ dinheiro: 50, pix: 120, maquininha: 0, banco: 0 });
    expect(f.entrou).toBe(11470); // 1000 + 170 + 10300 (os 9.367,90 de novembro não entram)
    expect(f.taxas).toBe(40);
    expect(f.liquido).toBe(11430);
  });

  it("saídas: Caixa + salário fixo entram; antes a saída de 999 era ignorada", () => {
    const f = montarFechamento(base);
    expect(f.saiu).toBe(2499); // 999 do Caixa + 1.500 de salário
    expect(f.resultado).toBe(8931); // 11.470 − 40 − 2.499
    expect(f.saidas.map((b) => b.categoria)).toEqual(["salario", "outros"]);
  });

  it("Pix do Asaas: conta, luz e pessoa sem regra saem; conta do Gabriel e entre contas ficam fora", () => {
    const f = montarFechamento({
      ...base,
      lancamentos: [],
      asaas: {
        ...base.asaas,
        saidas: [
          { data: "2026-11-06", descricao: "Transação via Pix com QR Code para TELEFONICA", valor: 121.59, tipo: "TRANSFER" },
          { data: "2026-11-07", descricao: "Transação via Pix com chave para C F CAICARA ", valor: 1250, tipo: "TRANSFER" },
          { data: "2026-11-08", descricao: "Transação via Pix com chave para Gabriel Collet", valor: 500, tipo: "TRANSFER" },
          { data: "2026-11-13", descricao: "Transação via Pix com chave para Diogo M", valor: 170, tipo: "TRANSFER" },
          { data: "2026-11-14", descricao: "Estorno de Pix", valor: -13, tipo: "PIX_TRANSACTION_DEBIT_REFUND" },
          { data: "2026-10-31", descricao: "Transação via Pix com chave para X", valor: 99, tipo: "TRANSFER" },
        ],
      },
      regras: [{ contem: "diogo m", categoria: "equipe" }],
    });
    expect(f.saiu).toBe(1778.59); // 121,59 + 170 − 13 + 1.500
    expect(f.fora.map((b) => [b.categoria, b.valor])).toEqual([
      ["interna", 1250],
      ["gabriel", 500],
    ]);
    expect(f.semCategoria).toEqual([]);
    expect(f.saidas.find((b) => b.categoria === "outros")?.valor).toBe(-13);
    expect(f.saidas.find((b) => b.categoria === "equipe")?.valor).toBe(170);
    const csv = fechamentoCsv(f);
    expect(csv).toContain("saida;2026-11-06;asaas;Celular e internet;TELEFONICA;-121,59");
    expect(csv).toContain("fora_do_resultado;2026-11-08;asaas;Foi para a conta do Gabriel;Gabriel Collet;-500,00");
  });

  it("confere o depósito do dia 20 com o previsto do mês anterior", () => {
    const f = montarFechamento(base);
    expect(f.totalpass.referente).toBe("2026-10");
    expect(f.totalpass.diferenca).toBe(-31.61);
    expect(f.totalpass.caiEm).toBe("2026-12-20");
  });

  it("sem depósito digitado: diferença vazia e nada da TotalPass no entrou", () => {
    const f = montarFechamento({ ...base, depositos: {}, asaas: null });
    expect(f.totalpass.diferenca).toBeNull();
    expect(f.entrou).toBe(170);
    expect(f.taxas).toBe(0);
  });

  it("vira o ano", () => {
    expect(mesVizinho("2026-12", 1)).toBe("2027-01");
    expect(mesVizinho("2026-01", -1)).toBe("2025-12");
  });
});
