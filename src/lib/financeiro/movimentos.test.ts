import { describe, expect, it } from "vitest";
import { categorizar, contraparte, porCategoria } from "@/lib/financeiro/movimentos";

describe("saídas do Asaas", () => {
  it("tira o nome de quem recebeu da descrição do Pix", () => {
    expect(contraparte("Transação via Pix com chave para André Collet")).toBe("André Collet");
    expect(contraparte("Transação via Pix com QR Code para TELEFONICA BRASIL S A")).toBe("TELEFONICA BRASIL S A");
    expect(contraparte("Pagamento de conta")).toBe("Pagamento de conta");
  });

  it.each([
    ["C F CAICARA SAO VICENTE LTDA", "interna"],
    ["Gabriel Collet", "gabriel"],
    ["CPFL PAULISTA", "agua_luz"],
    ["COMPANHIA DE SANEAMENTO SABESP", "agua_luz"],
    ["TELEFONICA BRASIL S A", "telefone"],
    ["Bruno Marques", "sem"],
  ])("%s → %s", (quem, cat) => {
    expect(categorizar(quem, [])).toBe(cat);
  });

  it("regra dele vale antes da padrão, a última gravada ganha, sem acento", () => {
    const regras = [
      { contem: "bruno marques", categoria: "outros" as const },
      { contem: "Bruno Marqués", categoria: "equipe" as const },
      { contem: "claro", categoria: "pessoal" as const },
    ];
    expect(categorizar("BRUNO MARQUES", regras)).toBe("equipe");
    expect(categorizar("Claro S.A.", regras)).toBe("pessoal");
  });

  it("agrupa por categoria, maior primeiro", () => {
    const b = porCategoria([
      { data: "2026-11-06", conta: "asaas", contraparte: "TELEFONICA", valor: 121.59, categoria: "telefone" },
      { data: "2026-11-17", conta: "asaas", contraparte: "TELEFONICA", valor: 152.61, categoria: "telefone" },
      { data: "2026-11-13", conta: "asaas", contraparte: "Diogo", valor: 170, categoria: "sem" },
    ]);
    expect(b.map((x) => [x.categoria, x.valor])).toEqual([
      ["telefone", 274.2],
      ["sem", 170],
    ]);
  });
});
