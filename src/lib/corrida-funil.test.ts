import { describe, expect, it } from "vitest";
import { contar, lerEnviados, lerMarcas, montarFunil } from "@/lib/corrida-funil";

describe("funil da corrida", () => {
  const inscritos = [
    { nome: "Ana", whatsapp: "5513991110000" },
    { nome: "Bia", whatsapp: "5513992220000" },
    { nome: "Ana de novo", whatsapp: "13991110000" },
    { nome: "Caio", whatsapp: "5513993330000" },
  ];
  it("junta envio, passe e marcação pelo número, sem repetir pessoa", () => {
    const enviados = lerEnviados("2026-12-01T10:00:00Z enviado 5513991110000 v1\n2026-12-01T10:12:00Z erro 0000 http 500\n2026-12-01T10:30:00Z enviado 13992220000 v2");
    const marcas = lerMarcas([
      JSON.stringify({ whatsapp: "5513992220000", etapa: "veio" }),
      JSON.stringify({ whatsapp: "5513992220000", etapa: "matriculou" }),
      JSON.stringify({ whatsapp: "5513993330000", etapa: "veio" }),
      JSON.stringify({ whatsapp: "5513993330000", etapa: null }),
    ].join("\n"));
    const f = montarFunil(inscritos, [{ whatsapp: "13992220000", data: "2026-12-02", hora: "7h" }], enviados, marcas);
    expect(f.map((l) => l.nome)).toEqual(["Ana", "Bia", "Caio"]);
    expect(f[0]).toMatchObject({ enviada: true, passe: undefined, etapa: undefined });
    expect(f[1]).toMatchObject({ enviada: true, passe: { data: "2026-12-02", hora: "7h" }, etapa: "matriculou" });
    expect(f[2]).toMatchObject({ enviada: false, etapa: undefined });
    expect(contar(f)).toEqual({ inscritos: 3, enviadas: 2, agendaram: 1, vieram: 1, matricularam: 1 });
  });
});
