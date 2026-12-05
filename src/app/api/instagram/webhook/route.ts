import { NextResponse } from "next/server";
import { assinaturaValida, lerRegras, registrar, tratarWebhook } from "@/lib/instagram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Webhook do Instagram (app CaicaraFit_oficial). GET = verificação da Meta; POST = eventos.

export async function GET(request: Request) {
  const u = new URL(request.url);
  const certo = process.env.IG_WEBHOOK_VERIFY;
  if (certo && u.searchParams.get("hub.mode") === "subscribe" && u.searchParams.get("hub.verify_token") === certo) {
    return new NextResponse(u.searchParams.get("hub.challenge") ?? "", { status: 200 });
  }
  return NextResponse.json({ error: "Verificação negada." }, { status: 403 });
}

export async function POST(request: Request) {
  const cru = await request.text();
  const assinado = assinaturaValida(cru, request.headers.get("x-hub-signature-256"), process.env.IG_APP_SECRET);
  if (!assinado) {
    // Sem segredo configurado só se aceita em modo ensaio (nada é enviado); ligado exige assinatura.
    const regras = await lerRegras();
    if (process.env.IG_APP_SECRET || regras.modo === "ligado") {
      await registrar({ tipo: "webhook-recusado", motivo: "assinatura inválida" });
      return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
    }
  }
  let corpo: unknown;
  try {
    corpo = JSON.parse(cru);
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }
  try {
    await tratarWebhook(corpo as Parameters<typeof tratarWebhook>[0]);
  } catch (e) {
    await registrar({ tipo: "webhook-erro", erro: (e as Error).message });
  }
  // A Meta reenvia se não receber 200 rápido; erro interno fica no log.
  return NextResponse.json({ ok: true });
}
