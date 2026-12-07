// Envio de texto pelo WhatsApp do box (Evolution API). Nunca lança: devolve false em falha.
// Aviso para o próprio Gabriel (AVISO_WHATSAPP) não vai pelo WhatsApp: vai pelo ntfy.

import { avisarDono } from "@/lib/ntfy";

export async function enviarWhatsapp(numero: string, texto: string): Promise<boolean> {
  const { EVOLUTION_URL, EVOLUTION_API_KEY, EVOLUTION_INSTANCE, AVISO_WHATSAPP } = process.env;
  if (AVISO_WHATSAPP && numero.replace(/\D/g, "") === AVISO_WHATSAPP.replace(/\D/g, "")) return avisarDono(texto);
  if (!EVOLUTION_URL || !EVOLUTION_API_KEY || !EVOLUTION_INSTANCE) return false;

  try {
    const response = await fetch(`${EVOLUTION_URL}/message/sendText/${EVOLUTION_INSTANCE}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: EVOLUTION_API_KEY },
      body: JSON.stringify({ number: numero, text: texto }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      console.error(`whatsapp: envio falhou com status ${response.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("whatsapp: envio falhou", error);
    return false;
  }
}
