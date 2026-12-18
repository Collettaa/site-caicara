import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/financeiro/fechamento-mes", () => ({
  fechamentoDoMes: vi.fn(async () => {
    throw new Error("sem chave");
  }),
}));

import { GET, POST } from "@/app/api/caixa/route";
import { lerCaixa } from "@/lib/caixa";
import { lerDepositos } from "@/lib/financeiro/fechamento";
import { lerRegras } from "@/lib/financeiro/movimentos";

const CHAVE = "chave-de-teste";
let dir: string;

const post = (corpo: unknown, chave = CHAVE) =>
  POST(new Request("http://x/api/caixa", { method: "POST", headers: { "x-chave": chave, "content-type": "application/json" }, body: JSON.stringify(corpo) }));

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "caixa-api-"));
  vi.stubEnv("DATA_DIR", dir);
  vi.stubEnv("PENDENCIAS_KEY", CHAVE);
});

afterEach(() => {
  vi.unstubAllEnvs();
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("/api/caixa", () => {
  it("recusa sem a chave certa", async () => {
    expect((await post({ acao: "lancar" }, "errada")).status).toBe(401);
    expect((await GET(new Request("http://x/api/caixa"))).status).toBe(401);
  });

  it("lança com data retroativa e apaga", async () => {
    const r = await post({ acao: "lancar", tipo: "saida", data: "2026-11-30", valor: "1.150,00", descricao: "Bruno Marques", forma: "banco" });
    expect(r.status).toBe(201);
    const l = await r.json();
    expect(l).toMatchObject({ data: "2026-11-30", valor: 1150, tipo: "saida", forma: "banco" });

    const g = await (await GET(new Request("http://x/api/caixa?mes=2026-11", { headers: { "x-chave": CHAVE } }))).json();
    expect(g.lancamentos).toHaveLength(1);
    expect(g.fechamento).toBeNull();
    expect(g.aviso).toContain("Asaas");

    expect((await post({ acao: "apagar", id: l.id })).status).toBe(200);
    expect((await lerCaixa()).lancamentos).toHaveLength(0);
    expect((await post({ acao: "apagar", id: l.id })).status).toBe(404);
  });

  it("recusa lançamento incompleto", async () => {
    expect((await post({ acao: "lancar", tipo: "saida", data: "2026-02-30", valor: 10, descricao: "x y" })).status).toBe(400);
    expect((await post({ acao: "lancar", tipo: "entrada", data: "2026-12-01", valor: 0, descricao: "Pix" })).status).toBe(400);
    expect((await post({ acao: "nada" })).status).toBe(400);
  });

  it("grava regra e depósito da TotalPass", async () => {
    expect((await post({ acao: "regra", contem: "Bruno Marques", categoria: "equipe" })).status).toBe(201);
    expect((await lerRegras()).some((x) => x.contem.toLowerCase().includes("bruno") && x.categoria === "equipe")).toBe(true);
    expect((await post({ acao: "regra", contem: "Bruno", categoria: "inventada" })).status).toBe(400);

    expect((await post({ acao: "deposito_totalpass", data: "2026-12-20", valor: 9368 })).status).toBe(201);
    expect((await lerDepositos())["2026-12"]).toMatchObject({ valor: 9368, data: "2026-12-20" });
  });

  it("paga conta uma vez só", async () => {
    expect((await post({ acao: "pagar_conta", contaId: "nao-existe", mes: "2026-12", data: "2026-12-05" })).status).toBe(400);
  });
});
