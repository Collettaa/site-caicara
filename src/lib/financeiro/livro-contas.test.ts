import { describe, expect, it } from "vitest";
import { lerExtratoInter } from "./inter";
import { casarTransferencias, montarLivroContas, movsMP, type Mov } from "./livro-contas";
import type { LinhaMP } from "./mercadopago";
import type { Movimento } from "./resumo";

// Nomes e valores inventados (repositório público). O Asaas devolve o extrato do mais novo para o mais antigo.
const asaas: Movimento[] = [
  { id: "t4", type: "TRANSFER", value: -500, balance: 1450, date: "2026-11-10", description: "Transação via Pix com chave para Gabriel Coll Teste" },
  { id: "t3", type: "TRANSFER", value: -1000, balance: 1950, date: "2026-11-07", description: "Transação via Pix com chave para C F CAICARA SAO VICENTE LTDA" },
  { id: "t2", type: "PAYMENT_FEE", value: -1.99, balance: 2950, date: "2026-11-05", description: "Taxa" },
  { id: "t1", type: "PAYMENT_RECEIVED", value: 150, balance: 2951.99, date: "2026-11-05", description: "Cobrança recebida", paymentId: "pay_1" },
];
const CSV = `Saldo: ;9.100,00

Data Lançamento;Descrição;Valor;Saldo
07/11/2026;Pix recebido: "Cp :19540550-C F CAICARA SAO VICENTE LTDA";1.000,00;1.000,00
20/11/2026;Pix recebido: "Cp :90400888-TOTAL PASS PARTICIPACOES LTDA";10.000,00;11.000,00
21/11/2026;Pix enviado: "Cp :90400888-Dona Do Imovel";-5.000,00;6.000,00
`;
const mp: LinhaMP[] = [
  { data: "2026-11-10", valor: 500, tipo: "veio_asaas", nome: "Veio do Asaas (box)", id: "m1" },
  { data: "2026-11-12", valor: -300, tipo: "pix_enviado", nome: null, id: "m2" },
];

const base = {
  mes: "2026-11",
  hoje: "2026-12-18",
  regras: [{ contem: "dona do imovel", categoria: "aluguel" as const }],
  asaas: { extrato: asaas, nomePorPagamento: { pay_1: "Aluna Teste" }, caiuNaConta: 150 },
  inter: { linhas: lerExtratoInter(CSV).linhas, ate: "2026-11-30" },
  mp: { linhas: mp, saldoInicial: 100, saldoFinal: 300, atualizadoEm: "2026-12-18T06:00:00-03:00" },
  lancamentos: [],
  fechamento: { saiu: 6500, taxas: 1.99, salario: 1500 },
};

describe("livro de todas as contas", () => {
  const l = montarLivroContas(base);

  it("transferência Asaas → Inter e Asaas → MP não contam duas vezes", () => {
    const internas = l.movimentos.filter((m) => m.natureza === "interna");
    expect(internas).toHaveLength(4);
    expect(internas.every((m) => m.par)).toBe(true);
    expect(l.internas).toBe(1500);
  });

  it("box = Asaas + Inter + Caixa, só dinheiro de fora", () => {
    expect(l.box.entrou).toBe(10150);
    expect(l.box.saiu).toBe(5001.99);
    expect(l.box.ficou).toBe(5148.01);
    expect(l.box.retiradas).toBe(0); // os 500 para o Gabriel caíram no MP: entre contas
  });

  it("com o Mercado Pago junto, a saída sem nome do MP entra", () => {
    expect(l.tudo.saiu).toBe(5301.99);
  });

  it("segunda forma: o saldo de cada banco fecha linha a linha", () => {
    const asa = l.contas.find((r) => r.conta === "asaas")!;
    expect(asa).toMatchObject({ saldoInicial: 2801.99, saldoFinal: 1450, saldoBate: true, quebras: 0 });
    expect(l.contas.find((r) => r.conta === "inter")!.saldoBate).toBe(true);
    expect(l.contas.find((r) => r.conta === "mp")!.saldoBate).toBe(true);
    expect(l.checagens.every((c) => c.ok)).toBe(true);
  });

  it("linha faltando quebra o saldo e aparece na conferência", () => {
    const furado = montarLivroContas({ ...base, asaas: { ...base.asaas, extrato: asaas.filter((m) => m.id !== "t2") } });
    expect(furado.contas.find((r) => r.conta === "asaas")!.saldoBate).toBe(false);
    expect(furado.checagens.some((c) => !c.ok && c.texto.startsWith("Asaas: o saldo não fecha"))).toBe(true);
  });

  it("saída do livro diferente do Resumo aparece", () => {
    const outro = montarLivroContas({ ...base, fechamento: { saiu: 7000, taxas: 1.99, salario: 1500 } });
    expect(outro.checagens.some((c) => !c.ok && c.texto.startsWith("Saídas do box"))).toBe(true);
  });

  it("lançamento à mão igual a uma entrada de banco é avisado como possível duplicado", () => {
    const dup = montarLivroContas({
      ...base,
      lancamentos: [{ id: "x", data: "2026-11-05", tipo: "entrada", forma: "pix", valor: 150, descricao: "Pix da aluna" }],
    });
    expect(dup.checagens.some((c) => !c.ok && c.texto.includes("lançada(s) à mão"))).toBe(true);
  });

  it("Pix devolvido abate a saída, igual ao Resumo", () => {
    const comEstorno = montarLivroContas({
      ...base,
      asaas: { ...base.asaas, extrato: [{ id: "t5", type: "PIX_TRANSACTION_DEBIT_REFUND", value: 13, balance: 1463, date: "2026-11-11", description: "Estorno" }, ...asaas] },
      fechamento: { saiu: 6487, taxas: 1.99, salario: 1500 },
    });
    expect(comEstorno.box.saiu).toBe(4988.99);
    expect(comEstorno.checagens.find((c) => c.texto.startsWith("Saídas do box"))?.ok).toBe(true);
  });

  it("Pix para o Gabriel sem par numa conta ligada vira 'foi para você'", () => {
    const sem = montarLivroContas({ ...base, mp: null });
    expect(sem.box.retiradas).toBe(500);
  });
});

describe("casarTransferencias", () => {
  it("só casa valor igual em até 3 dias", () => {
    const m = (id: string, conta: Mov["conta"], data: string, valor: number, natureza: Mov["natureza"]): Mov => ({ id, conta, data, valor, quem: "", natureza, rotulo: "", saldo: null });
    const movs = [m("a", "asaas", "2026-11-01", -100, "interna"), m("b", "inter", "2026-11-09", 100, "interna"), m("c", "inter", "2026-11-02", 99, "interna")];
    casarTransferencias(movs);
    expect(movs.every((x) => !x.par)).toBe(true);
  });
});

describe("movsMP com regra só do Mercado Pago", () => {
  const linha = (nome: string | null, valor: number): LinhaMP => ({ data: "2026-11-10", valor, tipo: "pagamento", nome, id: nome ?? "x" });
  it("marca do box só com regra conta mp; regra geral não vale no MP; pessoal não vira box", () => {
    const regras = [
      { contem: "vivo fixo", categoria: "telefone" as const, conta: "mp" as const },
      { contem: "loja teste", categoria: "pessoal" as const, conta: "mp" as const },
      { contem: "mercado teste", categoria: "material" as const },
    ];
    const m = movsMP([linha("Vivo Fixo SP", -129.99), linha("Loja Teste", -40), linha("Mercado Teste", -30), linha(null, -500)], regras);
    expect(m.map((x) => Boolean(x.doBox))).toEqual([true, false, false, false]);
    expect(m[0].rotulo).toBe("Celular e internet (do box, pelo Mercado Pago)");
  });
});
