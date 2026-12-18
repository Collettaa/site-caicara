import { describe, expect, it } from "vitest";
import { diasDoCaixa, previsaoDoMes, saidasParaContas, somaCaixa } from "@/lib/caixa-livro";
import type { Conta as ContaFixa } from "@/lib/caixa";
import type { Mov } from "@/lib/financeiro/livro-contas";

const mov = (x: Partial<Mov>): Mov => ({ id: Math.random().toString(36), conta: "asaas", data: "2026-11-02", valor: 100, quem: "Aluno Teste", natureza: "entrada", rotulo: "Pix", saldo: null, ...x });

describe("diasDoCaixa", () => {
  const movimentos = [
    mov({ valor: 150 }),
    mov({ conta: "inter", valor: 3000, quem: "TotalPass", rotulo: "depósito" }),
    mov({ valor: -5, natureza: "taxa", quem: "Asaas" }),
    mov({ conta: "inter", valor: -800, natureza: "saida", quem: "Professora Teste" }),
    // Asaas → Inter: aparece, não soma
    mov({ valor: -1000, natureza: "interna", quem: "C F Teste", par: "p" }),
    mov({ id: "p", conta: "inter", valor: 1000, natureza: "interna", quem: "C F Teste" }),
    // Pix para o dono: fora do sobrou
    mov({ valor: -300, natureza: "retirada", quem: "Dono" }),
    // Mercado Pago: coluna própria, fora do box
    mov({ conta: "mp", valor: -60, natureza: "saida", quem: "Mercado" }),
    mov({ conta: "caixa", valor: 40, quem: "avulsa dinheiro" }),
    mov({ data: "2026-11-03", valor: 70 }),
  ];
  const dias = diasDoCaixa("2026-11", "2026-11-03", { movimentos }, [], null);

  it("junta os 3 bancos e o lançado à mão, sem contar entre contas nem retirada", () => {
    const d = dias[1];
    expect(d.porConta).toEqual({ asaas: 150, inter: 3000, mp: 0, caixa: 40 });
    expect(d.entrou).toBe(3190);
    expect(d.saiu).toBe(805);
    expect(d.movimento).toBe(2385);
    expect(d.mp).toBe(-60);
    expect(d.movs.some((m) => m.conta === "caixa")).toBe(false);
    expect(dias[2].acumulado).toBe(2455);
  });

  it("soma do mês e saídas para dar baixa nas contas", () => {
    const s = somaCaixa(dias);
    expect(s).toMatchObject({ asaas: 220, inter: 3000, caixa: 40, entrou: 3260, saiu: 805, resultado: 2455, mp: -60 });
    // saldo de Asaas + Inter + Caixa mudou 2.155: os 300 do Pix para o dono saíram do box
    expect(s.deVerdade).toBe(2155);
    expect(s.paraVoce).toBe(300);
    expect(saidasParaContas({ movimentos })).toEqual([
      { data: "2026-11-02", conta: "Inter", quem: "Professora Teste", valor: 800 },
    ]);
  });
});

describe("compra do box no Mercado Pago (regra só do MP)", () => {
  it("conta como saída do box e sai da coluna do MP", () => {
    const movimentos = [mov({ conta: "mp", valor: -129.99, natureza: "saida", quem: "Vivo Fixo", doBox: true }), mov({ conta: "mp", valor: -50, natureza: "saida", quem: "Mercado" })];
    const [d] = diasDoCaixa("2026-11", "2026-11-02", { movimentos }, [], null).slice(1);
    expect(d.saiu).toBe(129.99);
    expect(d.mp).toBe(-50);
    expect(d.deVerdade).toBe(0);
  });
});

describe("previsaoDoMes", () => {
  const conta = (x: Partial<ContaFixa>): ContaFixa => ({ id: "c", nome: "Aluguel", valor: 5000, dia: 20, grupo: "casa", desde: "2026-12", ...x });
  it("saldo + depósito − contas na ordem do dia; atrasada entra hoje; paga e já paga em parte descontam", () => {
    const p = previsaoDoMes(
      "2026-12-18",
      800,
      [
        { conta: conta({}), vence: "2026-12-20", situacao: "aberta", pago: 0 },
        { conta: conta({ nome: "Grazy", valor: 800 }), vence: "2026-12-07", situacao: "atrasada", pago: 400 },
        { conta: conta({ nome: "Maria", valor: 1500 }), vence: "2026-12-07", situacao: "paga", pago: 1500 },
        { conta: conta({ nome: "Luz", valor: 480 }), vence: "2026-12-22", situacao: "aberta", pago: 0 },
      ],
      [{ data: "2026-12-20", quem: "Depósito TotalPass (previsto)", valor: 9000 }],
    );
    expect(p.eventos.map((e) => [e.data.slice(8), e.quem, e.valor, e.saldo])).toEqual([
      ["18", "Grazy", -400, 400],
      ["20", "Aluguel", -5000, -4600],
      ["20", "Depósito TotalPass (previsto)", 9000, 4400],
      ["22", "Luz", -480, 3920],
    ]);
    expect(p.menor).toEqual({ data: "2026-12-20", saldo: -4600 });
    expect(p.fim).toBe(3920);
  });
});
