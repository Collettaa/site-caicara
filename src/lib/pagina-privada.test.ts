import { describe, expect, it } from "vitest";
import { arquivoDaPagina, chaveValida } from "@/lib/pagina-privada";

describe("página privada", () => {
  it("só aceita chave de 32 hexadecimais", () => {
    expect(chaveValida("a".repeat(32))).toBe(true);
    for (const ruim of ["", "a".repeat(31), "A".repeat(32), "../caixa.json", `${"a".repeat(32)}/..`, undefined]) expect(chaveValida(ruim)).toBe(false);
  });

  it("não monta caminho com chave inválida", () => {
    expect(() => arquivoDaPagina("../../caixa")).toThrow();
    expect(arquivoDaPagina("b".repeat(32))).toMatch(/paginas[\\/]b{32}\.html$/);
  });
});
