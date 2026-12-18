import { describe, expect, it } from "vitest";
import { diasDoCaixa, saidasParaContas, somaCaixa } from "@/lib/caixa-livro";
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
    expect(saidasParaContas({ movimentos })).toEqual([
      { data: "2026-11-02", conta: "Inter", quem: "Professora Teste", valor: 800 },
    ]);
  });
});
