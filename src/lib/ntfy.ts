// Alerta para o celular do Gabriel pelo app ntfy. Desde 07/12/2026 nenhum aviso para ele sai
// pelo WhatsApp (o número do box já foi bloqueado por excesso de envio). Nunca lança.

const TOPICO_PADRAO = "caicara-vigia-15c91c6674";

export async function avisarDono(texto: string, titulo = "Caiçara Fit"): Promise<boolean> {
  const topic = process.env.NTFY_TOPICO || TOPICO_PADRAO;
  try {
    // Publicação em JSON aceita acento no título (cabeçalho HTTP não aceita).
    const r = await fetch("https://ntfy.sh/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, title: titulo, message: texto, tags: ["bell"] }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!r.ok) console.error(`ntfy: aviso falhou com status ${r.status}`);
    return r.ok;
  } catch (error) {
    console.error("ntfy: aviso falhou", error);
    return false;
  }
}
