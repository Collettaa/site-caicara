import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { nomeMidiaValido, pastaMidia } from "@/lib/instagram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// A Meta baixa a imagem/vídeo daqui na hora de publicar (precisa de URL pública).
export async function GET(_request: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const { arquivo } = await params;
  if (!nomeMidiaValido(arquivo)) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  try {
    const dados = await fs.readFile(path.join(pastaMidia(), arquivo));
    const tipo = /\.mp4$/i.test(arquivo) ? "video/mp4" : "image/jpeg";
    return new NextResponse(new Uint8Array(dados), { headers: { "Content-Type": tipo, "Cache-Control": "public, max-age=3600" } });
  } catch {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }
}
