import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { mercadoPagoDoMes, mesesMP, resumirMP, type MesMP } from "./mercadopago";

// Valores de dez/2026 (nomes trocados).
const dez: MesMP = {
  mes: "2026-12",
  atualizadoEm: "2026-12-17T06:10:00-03:00",
  saldoInicial: 303.76,
  saldoFinal: 39,
  linhas: [
    { data: "2026-12-02", valor: 2090, tipo: "veio_asaas", nome: "Veio do Asaas (box)", id: "1" },
    { data: "2026-12-02", valor: 1500, tipo: "recebido", nome: "Pix de conta no BANCO X", id: "2" },
    { data: "2026-12-01", valor: -12, tipo: "pagamento", nome: "Fulana", id: "3" },
    { data: "2026-12-03", valor: -3680, tipo: "pix_enviado", nome: null, id: "4" },
    { data: "2026-12-05", valor: 0.66, tipo: "rendimento", nome: "Rendimento da conta", id: "5" },
  ],
};

describe("resumirMP", () => {
  it("separa o que veio do Asaas, o recebido e o que saiu", () => {
    const r = resumirMP(dez);
    expect(r.veioDoAsaas).toBe(2090);
    expect(r.recebido).toBe(1500);
    expect(r.entrou).toBe(3590.66);
    expect(r.saiu).toBe(3692);
    expect(r.saiuSemNome).toBe(3680);
    expect(r.pagamentos).toBe(12);
    expect(r.saldoFinal).toBe(39);
  });
});

describe("leitura dos arquivos do robô", () => {
  it("lê os meses gravados e devolve null para mês sem arquivo", async () => {
    process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), "mp-"));
    mkdirSync(path.join(process.env.DATA_DIR, "mercadopago"));
    writeFileSync(path.join(process.env.DATA_DIR, "mercadopago", "2026-12.json"), JSON.stringify(dez));
    writeFileSync(path.join(process.env.DATA_DIR, "mercadopago", "2026-11.json"), JSON.stringify({ ...dez, mes: "2026-11", linhas: [] }));
    expect((await mercadoPagoDoMes("2026-12"))?.veioDoAsaas).toBe(2090);
    expect(await mercadoPagoDoMes("2026-10")).toBeNull();
    expect((await mesesMP()).map((m) => m.mes)).toEqual(["2026-11", "2026-12"]);
  });
});
