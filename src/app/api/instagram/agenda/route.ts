import { NextResponse } from "next/server";
import { agendar, cancelar, lerAgenda, lerRegras, limitePublicacao, nomeMidiaValido, quandoValido, rodarAgenda, salvarRegras, ultimosEventos, type Regras, type TipoPost } from "@/lib/instagram";
import { chaveValida } from "@/lib/pendencias";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

// Agenda de posts do Instagram. Timer da VPS (rodar) e o ig.py do PC. Mesma chave das pendências (x-chave).
const negado = () => NextResponse.json({ error: "Chave inválida." }, { status: 401 });
const TIPOS: TipoPost[] = ["feed", "carrossel", "reels", "story"];

export async function GET(request: Request) {
  if (!chaveValida(request.headers.get("x-chave"))) return negado();
  return NextResponse.json({ posts: await lerAgenda(), regras: await lerRegras(), eventos: await ultimosEventos(40) });
}

/**
 * { acao: "novo", data, hora, tipo, midias: [...], legenda, capa? }
 * { acao: "cancelar", id } · { acao: "rodar" } · { acao: "limite" } · { acao: "regras", regras }
 */
export async function POST(request: Request) {
  if (!chaveValida(request.headers.get("x-chave"))) return negado();
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const acao = b?.acao;

  if (acao === "rodar") return NextResponse.json(await rodarAgenda());
  if (acao === "limite") return NextResponse.json(await limitePublicacao());
  if (acao === "cancelar") {
    const ok = await cancelar(String(b?.id ?? ""));
    return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
  }
  if (acao === "regras") {
    const r = b?.regras as Regras | undefined;
    if (!r || (r.modo !== "ensaio" && r.modo !== "ligado") || !Array.isArray(r.comentarios) || !Array.isArray(r.directs)) {
      return NextResponse.json({ error: "Regras inválidas." }, { status: 400 });
    }
    return NextResponse.json(await salvarRegras(r));
  }
  if (acao === "novo") {
    const quando = quandoValido(b?.data, b?.hora);
    const tipo = b?.tipo as TipoPost;
    const midias = Array.isArray(b?.midias) ? (b.midias as unknown[]).map(String) : [];
    const legenda = String(b?.legenda ?? "").slice(0, 2200);
    const capa = typeof b?.capa === "string" ? b.capa : undefined;
    if (!quando || !TIPOS.includes(tipo)) return NextResponse.json({ error: "Falta data, hora ou tipo." }, { status: 400 });
    if (!midias.length || !midias.every(nomeMidiaValido) || (capa && !nomeMidiaValido(capa))) {
      return NextResponse.json({ error: "Mídia inválida (jpg ou mp4 já enviada para ig-midia)." }, { status: 400 });
    }
    if (tipo === "carrossel" && (midias.length < 2 || midias.length > 10)) return NextResponse.json({ error: "Carrossel: 2 a 10 mídias." }, { status: 400 });
    if (tipo !== "carrossel" && midias.length !== 1) return NextResponse.json({ error: "Feed, reels e story: 1 mídia." }, { status: 400 });
    if (tipo === "reels" && !/\.mp4$/i.test(midias[0])) return NextResponse.json({ error: "Reels precisa de .mp4." }, { status: 400 });
    return NextResponse.json(await agendar({ quando, tipo, midias, legenda, capa }), { status: 201 });
  }
  return NextResponse.json({ error: "acao: novo, cancelar, rodar, limite ou regras." }, { status: 400 });
}
