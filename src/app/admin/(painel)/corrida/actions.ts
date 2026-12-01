"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin-auth";
import { listInscricoes } from "@/lib/corrida-bambu";
import { chave, etapas, marcarEtapa, type Etapa } from "@/lib/corrida-funil";

/** Veio / matriculou / não vai: só para quem está inscrito na corrida. `null` desfaz. */
export async function marcarEtapaAction(whatsapp: string, etapa: Etapa | null): Promise<void> {
  await exigirAdmin();
  if (etapa !== null && !etapas.includes(etapa)) return;
  const inscrito = (await listInscricoes()).some((i) => chave(i.whatsapp) === chave(whatsapp));
  if (inscrito) await marcarEtapa(whatsapp, etapa);
  revalidatePath("/admin/corrida");
}
