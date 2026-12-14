import { NextResponse } from "next/server";
import { avisar, inscrever, inscricoesAbertas, validar } from "@/lib/arvore";
import { normalizeWhatsapp } from "@/lib/contato";
import { agoraSP } from "@/lib/lembretes";

export const runtime = "nodejs";

const erro = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!inscricoesAbertas(agoraSP())) return erro("As inscrições encerraram.", 410);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return erro("Dados inválidos.", 400);
  }
  if (!body || typeof body !== "object") return erro("Dados inválidos.", 400);

  // Campo escondido: só robô preenche.
  if (typeof body.site === "string" && body.site.trim()) return NextResponse.json({ ok: true });

  const r = validar(body, normalizeWhatsapp);
  if ("erro" in r) return erro(r.erro, 400);

  let feita;
  try {
    feita = await inscrever(r.dados);
  } catch (e) {
    console.error("arvore: falha ao salvar", e);
    return erro("Não deu pra salvar agora. Tenta de novo.", 500);
  }
  if (!feita) return erro("A aula lotou. Chama a gente no WhatsApp: se abrir vaga, a gente avisa.", 409);

  if (!feita.repetida) await avisar(r.dados, feita.total);
  return NextResponse.json({ ok: true });
}
