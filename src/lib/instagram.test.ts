import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { acharGatilho, assinaturaValida, mensagensDoAgente, contemPalavra, nomeMidiaValido, normalizar, quandoValido, regrasPadrao, vencidos, type PostAgendado, validarDecisao, promptResposta } from "./instagram";

const post = (id: string, quando: string, status: PostAgendado["status"] = "pendente"): PostAgendado => ({
  id, quando, status, tipo: "feed", midias: ["a.jpg"], legenda: "", criadoEm: "2026-12-01T00:00:00Z",
});

describe("instagram", () => {
  it("normaliza acento e pontuação", () => {
    expect(normalizar("  Quero TREINO!!! Horário? ")).toBe("quero treino horario");
  });

  it("casa palavra inteira, não pedaço", () => {
    expect(contemPalavra("quero treino!", "treino")).toBe(true);
    expect(contemPalavra("meus treinos", "treino")).toBe(false);
    expect(contemPalavra("Semana grátis?", "semana gratis")).toBe(true);
  });

  it("acha o gatilho do comentário e a resposta de direct", () => {
    const r = regrasPadrao();
    expect(acharGatilho("TREINO", r.comentarios)).not.toBeNull();
    expect(acharGatilho("que lindo 😍", r.comentarios)).toBeNull();
    expect(acharGatilho("qual o horário de sábado?", r.directs)?.palavras).toContain("horario");
    expect(acharGatilho("quanto custa?", r.directs)?.resposta).toContain("WhatsApp");
  });

  it("começa em modo ensaio", () => {
    expect(regrasPadrao().modo).toBe("ensaio");
  });

  it("confere a assinatura da Meta", () => {
    const corpo = '{"object":"instagram"}';
    const sig = "sha256=" + createHmac("sha256", "segredo").update(corpo).digest("hex");
    expect(assinaturaValida(corpo, sig, "segredo")).toBe(true);
    expect(assinaturaValida(corpo, sig, "outro")).toBe(false);
    expect(assinaturaValida(corpo, null, "segredo")).toBe(false);
    expect(assinaturaValida(corpo, sig, undefined)).toBe(false);
  });

  it("pega só os posts vencidos e pendentes, em ordem", () => {
    const v = vencidos(
      [post("b", "2026-12-08T18:00"), post("a", "2026-12-08T12:00"), post("c", "2026-12-09T12:00"), post("x", "2026-12-01T12:00", "publicado"), post("p", "2026-12-08T06:00", "processando")],
      "2026-12-08T18:00",
    );
    expect(v.map((p) => p.id)).toEqual(["p", "a", "b"]);
  });

  it("solta post do mesmo dia com a hora no formato do agoraSP (espaço)", () => {
    const v = vencidos([post("hoje", "2026-12-11T16:15"), post("depois", "2026-12-11T19:00")], "2026-12-11 16:36");
    expect(v.map((p) => p.id)).toEqual(["hoje"]);
  });

  it("valida data, hora e nome de mídia", () => {
    expect(quandoValido("2026-12-08", "18:00")).toBe("2026-12-08T18:00");
    expect(quandoValido("08/12", "18h")).toBeNull();
    expect(nomeMidiaValido("dez-08-carrossel-1.jpg")).toBe(true);
    expect(nomeMidiaValido("../senha.jpg")).toBe(false);
    expect(nomeMidiaValido("arte.png")).toBe(false);
  });
});

describe("resposta por IA", () => {
  it("só deixa passar resposta curta e sem preço", () => {
    expect(validarDecisao({ acao: "responder", texto: "Valeu, galera! 💛" })).toEqual({ acao: "responder", texto: "Valeu, galera! 💛" });
    expect(validarDecisao({ acao: "responder", texto: "Plano por R$ 150" }).acao).toBe("avisar");
    expect(validarDecisao({ acao: "responder", texto: "Bora #treino" }).acao).toBe("avisar");
    expect(validarDecisao({ acao: "responder", texto: "x".repeat(201) }).acao).toBe("avisar");
    expect(validarDecisao({ acao: "responder" }).acao).toBe("avisar");
  });
  it("resposta estranha vira aviso; spam é pulado", () => {
    expect(validarDecisao(null).acao).toBe("avisar");
    expect(validarDecisao({ acao: "qualquer" }).acao).toBe("avisar");
    expect(validarDecisao({ acao: "pular", texto: "oi" })).toEqual({ acao: "pular" });
  });
  it("o prompt leva comentário, legenda e orientação", () => {
    const p = promptResposta("Que treino top", "Treino de sábado na praia", "fala de Natal");
    expect(p).toContain("<<Que treino top>>");
    expect(p).toContain("<<Treino de sábado na praia>>");
    expect(p).toContain("Orientação do dono: fala de Natal");
    expect(promptResposta("a", "b")).not.toContain("Orientação");
  });
});

describe("agente do AgenteIA no direct", () => {
  it("manda as mensagens curtas na ordem, só quando liberado", () => {
    const r = { reply: "Oi!\n\nBora?", replies: [{ text: "Oi!", delayMs: 1300 }, { text: "Bora?", delayMs: 99999 }], send: true, reason: "perfil de teste" };
    expect(mensagensDoAgente(r)).toEqual([{ text: "Oi!", delayMs: 1300 }, { text: "Bora?", delayMs: 5000 }]);
    expect(mensagensDoAgente({ ...r, send: false })).toEqual([]);
    expect(mensagensDoAgente({ ...r, superseded: true })).toEqual([]);
    expect(mensagensDoAgente({ reply: "Oi", send: true, reason: "ok" })).toEqual([{ text: "Oi", delayMs: 0 }]);
  });
});
