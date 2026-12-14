"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin-auth";
import { inscrever, marcarPresente, remover, validar } from "@/lib/arvore";
import { normalizeWhatsapp } from "@/lib/contato";

export async function presenteAction(whatsapp: string, presente: boolean): Promise<void> {
  await exigirAdmin();
  await marcarPresente(whatsapp, presente);
  revalidatePath("/admin/arvore");
}

export async function removerAction(whatsapp: string): Promise<void> {
  await exigirAdmin();
  await remover(whatsapp);
  revalidatePath("/admin/arvore");
}

/** Inscrição no balcão. Não trava em aula cheia: quem decide é o Gabriel. */
export async function adicionarAction(form: FormData): Promise<void> {
  await exigirAdmin();
  const r = validar(Object.fromEntries(form), normalizeWhatsapp);
  if ("erro" in r) redirect("/admin/arvore?erro=1");
  await inscrever(r.dados, true);
  revalidatePath("/admin/arvore");
  redirect("/admin/arvore?ok=1");
}
