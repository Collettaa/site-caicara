import { createHmac, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { armazem, novoId } from "@/lib/armazem";
import { agoraSP } from "@/lib/lembretes";
import { enviarWhatsapp } from "@/lib/whatsapp";

// Automação do Instagram da Caiçara pela Graph API oficial (token do usuário do sistema da Meta).
// Publicação agendada + webhook (comentário com palavra → direct, direct com dúvida → resposta,
// marcação em story → aviso no WhatsApp do Gabriel).
// MODO "ensaio" (padrão): grava o que faria e não envia nada para ninguém.

const VERSAO = () => process.env.META_API_VERSION ?? "v26.0";
const GRAPH = () => `https://graph.facebook.com/${VERSAO()}`;
const pastaDados = () => process.env.DATA_DIR ?? path.join(process.cwd(), "data");
export const pastaMidia = () => path.join(pastaDados(), "ig-midia");

// ---------------- tipos ----------------

export type TipoPost = "feed" | "carrossel" | "reels" | "story";
export type StatusPost = "pendente" | "processando" | "publicado" | "erro" | "cancelado";

export interface PostAgendado {
  id: string;
  quando: string; // "AAAA-MM-DDTHH:MM" no horário de São Paulo
  tipo: TipoPost;
  midias: string[]; // nomes de arquivo em ig-midia/
  legenda: string;
  capa?: string; // reels: imagem de capa em ig-midia/
  status: StatusPost;
  containers?: string[]; // ids de container criados (filhos do carrossel ou o único)
  container?: string; // container final (carrossel/reels/story/feed)
  mediaId?: string;
  permalink?: string;
  erro?: string;
  tentativas?: number;
  criadoEm: string;
  publicadoEm?: string;
}

export interface Gatilho {
  palavras: string[]; // basta uma aparecer (sem acento, sem caixa)
  direct: string; // mensagem privada para quem comentou
  respostaPublica?: string; // resposta embaixo do comentário
}

export interface RespostaDirect {
  palavras: string[];
  resposta: string;
}

export interface Regras {
  modo: "ensaio" | "ligado";
  comentarios: Gatilho[];
  directs: RespostaDirect[];
  avisarMarcacao: boolean;
  // Resposta escrita pela IA para comentário sem palavra-chave. Começa em ensaio.
  respostaIA?: { modo: "desligado" | "ensaio" | "ligado"; instrucoes?: string };
}

const WHATS = "https://wa.me/5513920013547";

// Textos iniciais. Só valem depois do ok do Gabriel (modo continua "ensaio" até ele ligar).
export const regrasPadrao = (): Regras => ({
  modo: "ensaio",
  comentarios: [
    {
      palavras: ["treino", "semana gratis"],
      direct:
        "Oi! Aqui é da Caiçara Fit 💛 A primeira semana de aula é grátis pra você conhecer o box. " +
        `Me chama no WhatsApp que a gente escolhe o melhor dia e horário pra você: ${WHATS}`,
      respostaPublica: "Te mandei no direct! 💛",
    },
  ],
  directs: [
    {
      palavras: ["horario", "horarios", "grade", "que horas"],
      resposta:
        "Cross: seg a sex 6h, 7h, 8h, 9h, 12h, 16h15, 18h30, 19h30 e 20h30 (quarta é dia de Hybrid, mesmos horários). " +
        "Sábado 10h e domingo 9h. Futevôlei na praia: seg a qui 6h, 7h, 8h, 17h30, 18h30 e 19h30. " +
        `A primeira semana de cross é grátis! Agenda pelo WhatsApp: ${WHATS}`,
    },
    {
      palavras: ["valor", "valores", "preco", "precos", "quanto custa", "mensalidade", "plano"],
      resposta: `Os planos a gente passa certinho pelo WhatsApp, junto com a semana grátis pra você conhecer: ${WHATS}`,
    },
    {
      palavras: ["endereco", "onde fica", "localizacao", "onde e"],
      resposta: "Av. Embaixador Pedro de Toledo, 593 — Centro, São Vicente. Vem conhecer! 💛",
    },
  ],
  avisarMarcacao: true,
  respostaIA: { modo: "ensaio" },
});

// ---------------- resposta coerente (IA) ----------------

export interface DecisaoIA {
  acao: "responder" | "avisar" | "pular";
  texto?: string;
}

export const promptResposta = (comentario: string, legenda: string, extra = "") =>
  [
    "Você responde comentários no Instagram da Caiçara Fit, box de cross, funcional e beach sports em São Vicente/SP.",
    'Voz: direta, informal, calorosa, jeito de praia e de bairro. Fala "você". Comunidade e treino que cabe na vida real.',
    "Regras:",
    "- Resposta curta: 1 frase, no máximo 140 caracteres, no máximo 1 emoji (💛 de preferência). Português do Brasil.",
    "- Coerente com o comentário e com o post. Elogio: agradece de um jeito específico. Marcou amigo: chama os dois pra treinar.",
    "  Só emoji: responde com carinho curto. Pergunta simples: responde se a resposta está na legenda; se não, convida pro direct.",
    "- Nunca fale preço, valor, desconto ou promessa de corpo/emagrecimento. Nunca invente horário, data ou evento que não está na legenda.",
    '- Reclamação, crítica, assunto sério (saúde, lesão, cobrança), xingamento ou algo que você não sabe: acao "avisar" (o dono responde).',
    '- Spam, propaganda de outro perfil, teste ou comentário sem conteúdo (ex.: "teste", "ok", "."): acao "pular".',
    '- Chame o box só de "Caiçara" ou "box". Nunca invente apelido, sigla, número ou @ que não esteja no comentário.',
    '- Sem hashtag, sem "Olá", sem assinatura.',
    extra ? `Orientação do dono: ${extra}` : "",
    `Legenda do post: <<${legenda.slice(0, 1200)}>>`,
    `Comentário: <<${comentario.slice(0, 500)}>>`,
    'Responda só JSON: {"acao":"responder"|"avisar"|"pular","texto":"..."}',
  ]
    .filter(Boolean)
    .join("\n");

// Trava final: o que a IA devolveu só vira resposta se passar aqui.
export function validarDecisao(bruto: unknown): DecisaoIA {
  const d = (bruto ?? {}) as Partial<DecisaoIA>;
  if (d.acao === "pular") return { acao: "pular" };
  if (d.acao !== "responder") return { acao: "avisar" };
  const texto = (d.texto ?? "").trim();
  if (!texto || texto.length > 200) return { acao: "avisar" };
  if (/r\$|\breais\b|desconto|promo[cç][aã]o|emagre|#/i.test(texto)) return { acao: "avisar" };
  return { acao: "responder", texto };
}

// ---------------- funções puras (testadas) ----------------

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** A palavra (ou expressão) aparece inteira no texto: "treino" casa com "quero treino!", não com "treinos". */
export function contemPalavra(texto: string, palavra: string): boolean {
  const t = ` ${normalizar(texto)} `;
  const p = normalizar(palavra);
  return p.length > 0 && t.includes(` ${p} `);
}

export function acharGatilho<T extends { palavras: string[] }>(texto: string, lista: T[]): T | null {
  return lista.find((g) => g.palavras.some((p) => contemPalavra(texto, p))) ?? null;
}

/** Assinatura X-Hub-Signature-256 da Meta (HMAC-SHA256 do corpo cru com o segredo do app). */
export function assinaturaValida(corpo: string, cabecalho: string | null, segredo: string | undefined): boolean {
  if (!segredo || !cabecalho?.startsWith("sha256=")) return false;
  const esperado = createHmac("sha256", segredo).update(corpo).digest();
  const recebido = Buffer.from(cabecalho.slice(7), "hex");
  return recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
}

/** Posts pendentes cuja hora já chegou, mais antigos primeiro. */
// "quando" é gravado "AAAA-MM-DDTHH:MM" e agoraSP() devolve "AAAA-MM-DD HH:MM": sem normalizar,
// "T" > " " e post do mesmo dia só saía depois da meia-noite (bug achado em 11/12/2026).
const instante = (q: string) => q.replace(" ", "T");

export function vencidos(posts: PostAgendado[], agora: string): PostAgendado[] {
  return posts
    .filter((p) => (p.status === "pendente" || p.status === "processando") && instante(p.quando) <= instante(agora))
    .sort((a, b) => a.quando.localeCompare(b.quando));
}

export function quandoValido(data: unknown, hora: unknown): string | null {
  if (typeof data !== "string" || typeof hora !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !/^\d{2}:\d{2}$/.test(hora)) return null;
  return `${data}T${hora}`;
}

export function nomeMidiaValido(nome: string): boolean {
  return /^[a-z0-9][a-z0-9._-]{2,80}\.(jpg|jpeg|mp4)$/i.test(nome) && !nome.includes("..");
}

// ---------------- armazenamento ----------------

const agenda = armazem<{ posts: PostAgendado[] }>("ig-agenda.json", () => ({ posts: [] }));
const regrasArq = armazem<Regras>("ig-regras.json", regrasPadrao);
const vistos = armazem<{ comentarios: string[]; directs: Record<string, string> }>("ig-vistos.json", () => ({
  comentarios: [],
  directs: {},
}));

export const lerAgenda = async () => (await agenda.ler()).posts;
export const lerRegras = () => regrasArq.ler();
export const salvarRegras = (nova: Regras) =>
  regrasArq.alterar((r) => {
    Object.assign(r, nova);
    return r;
  });

export async function agendar(p: Omit<PostAgendado, "id" | "status" | "criadoEm">): Promise<PostAgendado> {
  const novo: PostAgendado = { ...p, id: novoId(), status: "pendente", criadoEm: new Date().toISOString() };
  await agenda.alterar((a) => a.posts.push(novo));
  return novo;
}

export async function cancelar(id: string): Promise<boolean> {
  return agenda.alterar((a) => {
    const p = a.posts.find((x) => x.id === id);
    if (!p || p.status === "publicado") return false;
    p.status = "cancelado";
    return true;
  });
}

const atualizar = (id: string, mudar: Partial<PostAgendado>) =>
  agenda.alterar((a) => {
    const p = a.posts.find((x) => x.id === id);
    if (p) Object.assign(p, mudar);
  });

export async function registrar(evento: Record<string, unknown>): Promise<void> {
  const linha = JSON.stringify({ em: new Date().toISOString(), ...evento }) + "\n";
  await fs.mkdir(pastaDados(), { recursive: true });
  await fs.appendFile(path.join(pastaDados(), "ig-eventos.jsonl"), linha);
}

export async function ultimosEventos(n = 50): Promise<unknown[]> {
  try {
    const bruto = await fs.readFile(path.join(pastaDados(), "ig-eventos.jsonl"), "utf8");
    return bruto.trim().split("\n").slice(-n).map((l) => JSON.parse(l));
  } catch {
    return [];
  }
}

// ---------------- Graph API ----------------

function cfg() {
  const token = process.env.META_ACCESS_TOKEN;
  const igUser = process.env.IG_USER_ID;
  const pagina = process.env.IG_PAGE_ID;
  if (!token || !igUser || !pagina) throw new Error("Falta META_ACCESS_TOKEN, IG_USER_ID ou IG_PAGE_ID.");
  return { token, igUser, pagina };
}

async function graph(metodo: "GET" | "POST", caminho: string, params: Record<string, string>, token: string) {
  const url = new URL(`${GRAPH()}/${caminho}`);
  const corpo = new URLSearchParams({ ...params, access_token: token });
  const resp =
    metodo === "GET"
      ? await fetch(`${url}?${corpo}`, { signal: AbortSignal.timeout(60_000) })
      : await fetch(url, { method: "POST", body: corpo, signal: AbortSignal.timeout(60_000) });
  const json = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
  if (!resp.ok || json.error) {
    const e = json.error as { message?: string; code?: number } | undefined;
    throw new Error(`Graph ${caminho}: ${e?.message ?? resp.status} (${e?.code ?? "?"})`);
  }
  return json;
}

let tokenPagina: { valor: string; ate: number } | null = null;
async function tokenDaPagina(): Promise<string> {
  if (tokenPagina && tokenPagina.ate > Date.now()) return tokenPagina.valor;
  const { token, pagina } = cfg();
  const r = await graph("GET", pagina, { fields: "access_token" }, token);
  tokenPagina = { valor: String(r.access_token), ate: Date.now() + 30 * 60_000 };
  return tokenPagina.valor;
}

const urlMidia = (nome: string) => `${process.env.SITE_URL ?? "https://caicara.store"}/api/instagram/midia/${nome}`;
const ehVideo = (nome: string) => /\.mp4$/i.test(nome);

async function statusContainer(id: string, token: string): Promise<string> {
  const r = await graph("GET", id, { fields: "status_code" }, token);
  return String(r.status_code ?? "");
}

async function esperarPronto(ids: string[], token: string, segundos: number): Promise<"pronto" | "processando" | string> {
  const fim = Date.now() + segundos * 1000;
  for (;;) {
    const st = await Promise.all(ids.map((i) => statusContainer(i, token)));
    if (st.some((s) => s === "ERROR" || s === "EXPIRED")) return `container com status ${st.join(",")}`;
    if (st.every((s) => s === "FINISHED")) return "pronto";
    if (Date.now() > fim) return "processando";
    await new Promise((r) => setTimeout(r, 3000));
  }
}

/** Cria os containers (uma vez) e publica quando estiverem prontos. Vídeo pode levar mais de uma rodada. */
async function publicarUm(p: PostAgendado): Promise<void> {
  const { token, igUser } = cfg();
  let { container, containers } = p;

  if (!container) {
    if (p.tipo === "carrossel") {
      containers = [];
      for (const m of p.midias) {
        const r = await graph(
          "POST",
          `${igUser}/media`,
          ehVideo(m)
            ? { media_type: "VIDEO", video_url: urlMidia(m), is_carousel_item: "true" }
            : { image_url: urlMidia(m), is_carousel_item: "true" },
          token,
        );
        containers.push(String(r.id));
      }
      const pronto = await esperarPronto(containers, token, 60);
      if (pronto !== "pronto") {
        await atualizar(p.id, { containers, status: pronto === "processando" ? "processando" : "erro", erro: pronto === "processando" ? undefined : pronto });
        return;
      }
      const r = await graph("POST", `${igUser}/media`, { media_type: "CAROUSEL", children: containers.join(","), caption: p.legenda }, token);
      container = String(r.id);
    } else {
      const m = p.midias[0];
      const base: Record<string, string> =
        p.tipo === "reels"
          ? { media_type: "REELS", video_url: urlMidia(m), caption: p.legenda, share_to_feed: "true", ...(p.capa ? { cover_url: urlMidia(p.capa) } : {}) }
          : p.tipo === "story"
            ? ehVideo(m)
              ? { media_type: "STORIES", video_url: urlMidia(m) }
              : { media_type: "STORIES", image_url: urlMidia(m) }
            : { image_url: urlMidia(m), caption: p.legenda };
      const r = await graph("POST", `${igUser}/media`, base, token);
      container = String(r.id);
    }
    await atualizar(p.id, { container, containers, status: "processando" });
  }

  const pronto = await esperarPronto([container], token, p.tipo === "reels" || p.midias.some(ehVideo) ? 120 : 60);
  if (pronto === "processando") return; // próxima rodada do timer tenta de novo
  if (pronto !== "pronto") {
    await atualizar(p.id, { status: "erro", erro: pronto });
    return;
  }
  const pub = await graph("POST", `${igUser}/media_publish`, { creation_id: container }, token);
  const mediaId = String(pub.id);
  let permalink: string | undefined;
  try {
    permalink = String((await graph("GET", mediaId, { fields: "permalink" }, token)).permalink ?? "") || undefined;
  } catch {
    /* sem permalink não é erro */
  }
  await atualizar(p.id, { status: "publicado", mediaId, permalink, publicadoEm: new Date().toISOString(), erro: undefined });
  await registrar({ tipo: "publicado", post: p.id, formato: p.tipo, permalink });
}

/** Chamado pelo timer da VPS a cada 5 minutos. */
export async function rodarAgenda(agora = agoraSP()): Promise<{ tentados: number; resultados: { id: string; status: string; erro?: string }[] }> {
  const fila = vencidos(await lerAgenda(), agora);
  const resultados: { id: string; status: string; erro?: string }[] = [];
  for (const p of fila) {
    const tentativas = (p.tentativas ?? 0) + 1;
    await atualizar(p.id, { tentativas });
    try {
      if (tentativas > 6) throw new Error("passou de 6 tentativas");
      await publicarUm(p);
    } catch (e) {
      const erro = (e as Error).message;
      await atualizar(p.id, { status: tentativas > 6 ? "erro" : p.status, erro });
      await registrar({ tipo: "erro-publicacao", post: p.id, erro });
      if (tentativas > 6) await avisarGabriel(`⚠️ Instagram: o post agendado para ${p.quando.replace("T", " ")} não saiu. Erro: ${erro}`);
    }
    const depois = (await lerAgenda()).find((x) => x.id === p.id);
    resultados.push({ id: p.id, status: depois?.status ?? "?", erro: depois?.erro });
  }
  return { tentados: fila.length, resultados };
}

export async function limitePublicacao(): Promise<unknown> {
  const { token, igUser } = cfg();
  return graph("GET", `${igUser}/content_publishing_limit`, { fields: "config,quota_usage" }, token);
}

// ---------------- webhook ----------------

async function avisarGabriel(texto: string): Promise<void> {
  const numero = process.env.AVISO_WHATSAPP;
  if (numero) await enviarWhatsapp(numero, texto);
}

async function mandarDirect(recipient: Record<string, string>, texto: string): Promise<void> {
  const { pagina } = cfg();
  const tk = await tokenDaPagina();
  await graph("POST", `${pagina}/messages`, { recipient: JSON.stringify(recipient), message: JSON.stringify({ text: texto }) }, tk);
}

async function responderComentario(commentId: string, texto: string): Promise<void> {
  const { token } = cfg();
  await graph("POST", `${commentId}/replies`, { message: texto }, token);
}

async function nomeDe(igsid: string): Promise<string> {
  try {
    const r = await graph("GET", igsid, { fields: "username" }, await tokenDaPagina());
    return r.username ? `@${r.username}` : "alguém";
  } catch {
    return "alguém";
  }
}

interface Comentario {
  id: string;
  text?: string;
  parent_id?: string;
  from?: { id?: string; username?: string };
  media?: { id?: string };
}

async function legendaDo(mediaId?: string): Promise<string> {
  if (!mediaId) return "";
  try {
    const r = await graph("GET", mediaId, { fields: "caption" }, cfg().token);
    return String(r.caption ?? "");
  } catch {
    return "";
  }
}

async function decidirComIA(comentario: string, legenda: string, extra?: string): Promise<DecisaoIA> {
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) return { acao: "avisar" };
  const modelo = process.env.IG_IA_MODELO ?? "gemini-2.5-flash";
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": chave },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: promptResposta(comentario, legenda, extra) }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.7, thinkingConfig: { thinkingBudget: 0 } },
      }),
      signal: AbortSignal.timeout(20000),
    });
    const j = await r.json();
    const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    return validarDecisao(JSON.parse(txt));
  } catch {
    return { acao: "avisar" };
  }
}

async function comentarioComIA(c: Comentario, regras: Regras): Promise<void> {
  const cfgIA = regras.respostaIA ?? { modo: "ensaio" as const };
  if (cfgIA.modo === "desligado" || c.parent_id) return; // só comentário principal, nunca conversa dentro de resposta
  const d = await decidirComIA(c.text ?? "", await legendaDo(c.media?.id), cfgIA.instrucoes);
  const base = { tipo: "comentario-ia", comentario: c.id, quem: c.from?.username, texto: c.text, post: c.media?.id, modo: cfgIA.modo, acao: d.acao };
  if (cfgIA.modo !== "ligado") return registrar({ ...base, responderia: d.texto });
  try {
    if (d.acao === "responder" && d.texto) await responderComentario(c.id, d.texto);
    if (d.acao === "avisar")
      await avisarGabriel(`💬 Comentário pra você responder no Instagram — @${c.from?.username ?? "alguém"}: "${(c.text ?? "").slice(0, 200)}"`);
    await registrar({ ...base, resposta: d.texto, enviado: true });
  } catch (e) {
    await registrar({ ...base, enviado: false, erro: (e as Error).message });
  }
}

async function tratarComentario(c: Comentario, regras: Regras): Promise<void> {
  if (!c.id || !c.text) return;
  if (c.from?.id && c.from.id === process.env.IG_USER_ID) return; // nosso próprio comentário
  const jaVisto = await vistos.alterar((v) => {
    if (v.comentarios.includes(c.id)) return true;
    v.comentarios.push(c.id);
    v.comentarios = v.comentarios.slice(-5000);
    return false;
  });
  if (jaVisto) return;
  const g = acharGatilho(c.text, regras.comentarios);
  if (!g) return comentarioComIA(c, regras);
  const base = { tipo: "comentario-gatilho", comentario: c.id, quem: c.from?.username, texto: c.text, post: c.media?.id, modo: regras.modo };
  if (regras.modo !== "ligado") return registrar({ ...base, enviaria: g.direct, responderia: g.respostaPublica });
  try {
    await mandarDirect({ comment_id: c.id }, g.direct);
    if (g.respostaPublica) await responderComentario(c.id, g.respostaPublica);
    await registrar({ ...base, enviado: true });
  } catch (e) {
    await registrar({ ...base, enviado: false, erro: (e as Error).message });
  }
}

interface Mensagem {
  sender?: { id?: string };
  message?: { mid?: string; text?: string; is_echo?: boolean; attachments?: { type?: string; payload?: { url?: string } }[] };
}

async function tratarMensagem(m: Mensagem, regras: Regras): Promise<void> {
  const quem = m.sender?.id;
  const msg = m.message;
  if (!quem || !msg || msg.is_echo || quem === process.env.IG_USER_ID) return;

  if (msg.attachments?.some((a) => a.type === "story_mention")) {
    await registrar({ tipo: "marcacao-story", quem, modo: regras.modo });
    if (regras.avisarMarcacao) {
      const nome = await nomeDe(quem);
      await avisarGabriel(`📣 ${nome} marcou a Caiçara no story. Abre o direct do Instagram e toca em "Adicionar ao seu story" (o story some em 24 h).`);
    }
    return;
  }

  if (!msg.text) return;
  const r = acharGatilho(msg.text, regras.directs);
  if (!r) {
    // Sem palavra conhecida: o agente do AgenteIA (o mesmo do WhatsApp) decide. Roda por fora
    // para a Meta receber o 200 na hora; ele espera a pessoa terminar de escrever.
    void responderComAgente(quem, msg).catch((e) => registrar({ tipo: "direct-agente", quem, erro: (e as Error).message }));
    return;
  }
  const chave = `${quem}:${normalizar(r.palavras[0])}`;
  const hoje = agoraSP().slice(0, 10);
  const repetida = await vistos.alterar((v) => {
    if (v.directs[chave] === hoje) return true;
    v.directs[chave] = hoje;
    return false;
  });
  if (repetida) return; // a mesma resposta no máximo 1 vez por dia por pessoa
  const base = { tipo: "direct-resposta", quem, texto: msg.text, modo: regras.modo };
  if (regras.modo !== "ligado") return registrar({ ...base, enviaria: r.resposta });
  try {
    await mandarDirect({ id: quem }, r.resposta);
    await registrar({ ...base, enviado: true });
  } catch (e) {
    await registrar({ ...base, enviado: false, erro: (e as Error).message });
  }
}

// ---------------- agente do AgenteIA (doc 20 e 21 do AgenteIA) ----------------

export interface RespostaAgente {
  reply: string | null;
  replies?: { text: string; delayMs: number }[];
  send: boolean;
  reason: string;
  superseded?: boolean;
  duplicate?: boolean;
}

/** O que mandar, na ordem. Nada se o agente não liberou o envio ou se outra mensagem assumiu. */
export function mensagensDoAgente(r: RespostaAgente): { text: string; delayMs: number }[] {
  if (!r?.send || r.superseded || r.duplicate) return [];
  const lista = r.replies?.length ? r.replies : r.reply ? [{ text: r.reply, delayMs: 0 }] : [];
  return lista
    .map((m) => ({ text: String(m.text ?? "").trim(), delayMs: Math.min(5000, Math.max(0, Number(m.delayMs) || 0)) }))
    .filter((m) => m.text);
}

const esperar = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

async function responderComAgente(quem: string, msg: NonNullable<Mensagem["message"]>): Promise<void> {
  const url = process.env.AGENTEIA_URL;
  const token = process.env.AGENTEIA_TOKEN;
  if (!url || !token) return; // sem configurar, segue como antes: quem responde é o Gabriel
  const nome = await nomeDe(quem);
  const res = await fetch(`${url.replace(/\/$/, "")}/api/channels/instagram/inbound`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-internal-token": token },
    body: JSON.stringify({
      tenantSlug: process.env.AGENTEIA_TENANT ?? "default",
      igUserId: quem,
      username: nome.startsWith("@") ? nome.slice(1) : null,
      text: msg.text,
      messageId: msg.mid ?? null,
    }),
    signal: AbortSignal.timeout(90000),
  });
  if (!res.ok) throw new Error(`AgenteIA ${res.status}`);
  const r = (await res.json()) as RespostaAgente;
  const enviar = mensagensDoAgente(r);
  const base = { tipo: "direct-agente", quem: nome, texto: msg.text, motivo: r.reason };
  if (!enviar.length) return registrar({ ...base, enviado: false, responderia: r.reply });
  for (const m of enviar) {
    await esperar(m.delayMs);
    await mandarDirect({ id: quem }, m.text);
  }
  await registrar({ ...base, enviado: true, mensagens: enviar.length });
}

interface Entrada {
  changes?: { field?: string; value?: Record<string, unknown> }[];
  messaging?: Mensagem[];
}

export async function tratarWebhook(corpo: { object?: string; entry?: Entrada[] }): Promise<void> {
  if (corpo.object !== "instagram" && corpo.object !== "page") return;
  const regras = await lerRegras();
  for (const e of corpo.entry ?? []) {
    for (const ch of e.changes ?? []) {
      if (ch.field === "comments" || ch.field === "live_comments") await tratarComentario(ch.value as unknown as Comentario, regras);
      else if (ch.field === "mentions") await registrar({ tipo: "marcacao", valor: ch.value });
    }
    for (const m of e.messaging ?? []) await tratarMensagem(m, regras);
  }
}
