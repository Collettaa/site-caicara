import { describe, expect, it } from "vitest";
import { mesVizinho, montarFechamento } from "@/lib/financeiro/fechamento";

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
