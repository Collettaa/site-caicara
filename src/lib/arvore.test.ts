import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { normalizeWhatsapp } from "@/lib/contato";
import { agoraArvore, arvore, diasQueFaltam, inscrever, inscricoesAbertas, listar, marcarPresente, movimentosAbertos, quantosAbertos, rotulosAbertura, temVaga, validar } from "@/lib/arvore";

describe("árvore: abertura dos movimentos", () => {
  it("abre na hora certa: dois em 14/12, dois em 23/12, um por dia no meio", () => {
    expect(arvore.aberturas).toHaveLength(12);
    expect(quantosAbertos("2026-12-14 07:59")).toBe(0);
    expect(quantosAbertos("2026-12-14 08:00")).toBe(1);
    expect(quantosAbertos("2026-12-14 16:00")).toBe(2);
    expect(quantosAbertos("2026-12-15 08:00")).toBe(3);
    expect(quantosAbertos("2026-12-23 08:00")).toBe(11);
    expect(quantosAbertos("2026-12-23 16:00")).toBe(12);
    expect(quantosAbertos("2027-01-02 00:00")).toBe(12);
  });

  it("não entrega movimento que ainda não abriu", () => {
    expect(movimentosAbertos("2026-12-15 12:00").map((m) => m.n)).toEqual([1, 2, 3]);
    expect(JSON.stringify(movimentosAbertos("2026-12-23 15:59"))).not.toContain("Devil");
  });

  it("usa a hora de São Paulo e diz quando abre", () => {
    expect(agoraArvore(new Date("2026-12-14T11:00:00Z"))).toBe("2026-12-14 08:00");
    const r = rotulosAbertura("2026-12-14 09:00");
    expect([r[1], r[2], r[6]]).toEqual(["hoje, 16h", "amanhã, 8h", "dia 19/12"]);
  });

  it("conta os dias e fecha a inscrição na hora do treino", () => {
    expect(diasQueFaltam("2026-12-14 08:00")).toBe(10);
    expect(diasQueFaltam("2026-12-30")).toBe(0);
    expect(inscricoesAbertas("2026-12-24 09:59")).toBe(true);
    expect(inscricoesAbertas("2026-12-24 10:00")).toBe(false);
  });
});

describe("árvore: inscrição", () => {
  beforeAll(() => {
    process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), "arvore-"));
  });
  const ana = { nome: "Ana", whatsapp: "5513999990001", vinculo: "aluno", nivel: "completo" } as const;

  it("mesmo WhatsApp atualiza, não duplica, e mantém o check-in", async () => {
    expect(await inscrever(ana)).toEqual({ total: 1, repetida: false });
    await marcarPresente(ana.whatsapp, true);
    expect(await inscrever({ ...ana, nivel: "adaptado" })).toEqual({ total: 1, repetida: true });
    expect(await listar()).toMatchObject([{ nivel: "adaptado", presente: true }]);
  });

  it("duas inscrições ao mesmo tempo entram as duas", async () => {
    await Promise.all([inscrever({ ...ana, whatsapp: "5513999990002" }), inscrever({ ...ana, whatsapp: "5513999990003" })]);
    expect(await listar()).toHaveLength(3);
  });

  it("lotou: só quem já está dentro pode mexer", async () => {
    const lista = await listar();
    expect(temVaga(lista, "5513999990009", 3)).toBe(false);
    expect(temVaga(lista, ana.whatsapp, 3)).toBe(true);
    expect(temVaga(lista, "5513999990009", undefined)).toBe(arvore.vagas === undefined);
  });

  it("recusa campo inventado", () => {
    const v = (x: object) => validar({ ...ana, whatsapp: "13 99999-0001", ...x }, normalizeWhatsapp);
    expect(v({})).toHaveProperty("dados.whatsapp", "5513999990001");
    expect(v({ vinculo: "toString" })).toHaveProperty("erro");
    expect(v({ whatsapp: "123" })).toHaveProperty("erro");
    expect(v({ nome: " " })).toHaveProperty("erro");
  });
});
