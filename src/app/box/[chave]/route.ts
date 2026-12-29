import { promises as fs } from "node:fs";
import { arquivoDaPagina, chaveValida } from "@/lib/pagina-privada";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fechado = { "X-Robots-Tag": "noindex, nofollow, noarchive", "Referrer-Policy": "no-referrer", "Cache-Control": "private, no-cache" };

// Mapa 3D do box: abre só para quem tem o link. Fora do menu e do sitemap.
export async function GET(_request: Request, { params }: { params: Promise<{ chave: string }> }) {
  const { chave } = await params;
  const naoAchou = () => new Response("Não encontrado.", { status: 404, headers: { ...fechado, "Content-Type": "text/plain; charset=utf-8" } });
  if (!chaveValida(chave)) return naoAchou();
  try {
    const html = await fs.readFile(arquivoDaPagina(chave), "utf8");
    return new Response(html, { headers: { ...fechado, "Content-Type": "text/html; charset=utf-8" } });
  } catch {
    return naoAchou();
  }
}
