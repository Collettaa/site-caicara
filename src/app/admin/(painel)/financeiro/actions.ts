"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin-auth";
import { dataValida, valorValido } from "@/lib/caixa";
import { apagarDeposito, gravarDeposito } from "@/lib/financeiro/fechamento";
import { CATEGORIAS_ESCOLHA, type Categoria, gravarRegra } from "@/lib/financeiro/movimentos";
import { esquecerBalanco } from "@/lib/financeiro/balanco";
import { importarExtratoInter, textoDoArquivo } from "@/lib/financeiro/inter";
import { confirmarCategoria, desfazerConfirmacao } from "@/lib/financeiro/livro-contas-mes";
import { checkinsDaPlanilha, importarCheckins, lerXlsx } from "@/lib/financeiro/totalpass";

/** Planilha de tokens da TotalPass (.xlsx). Importar de novo não duplica. */
export async function importarTotalPassAction(form: FormData): Promise<void> {
  await exigirAdmin();
  const mes = String(form.get("mes") ?? "");
  const arquivo = form.get("planilha");
  const voltar = (qs: string) => redirect(`/admin/financeiro?mes=${encodeURIComponent(mes)}&${qs}#totalpass`);
  if (!(arquivo instanceof File) || arquivo.size === 0) voltar("tp=vazio");
  let resultado: { novos: number; total: number };
  try {
    const checkins = checkinsDaPlanilha(lerXlsx(new Uint8Array(await (arquivo as File).arrayBuffer())));
    resultado = await importarCheckins(checkins);
  } catch (e) {
    console.error("[totalpass]", e instanceof Error ? e.message.slice(0, 200) : e);
    return voltar("tp=erro");
  }
  revalidatePath("/admin/financeiro");
  voltar(`tp=ok&novos=${resultado.novos}`);
}

/** Depósito da TotalPass que caiu no dia 20 (até o Inter estar conectado, digitado aqui). */
export async function depositoTotalPassAction(form: FormData): Promise<void> {
  await exigirAdmin();
  const mes = String(form.get("mes") ?? "");
  if (!/^\d{4}-\d{2}$/.test(mes)) redirect("/admin/financeiro");
  const voltar = (qs: string) => redirect(`/admin/financeiro?mes=${mes}&${qs}#fechamento`);
  if (form.get("apagar")) {
    await apagarDeposito(mes);
    revalidatePath("/admin/financeiro");
    voltar("dep=apagado");
  }
  const valor = valorValido(form.get("valor"));
  const data = dataValida(form.get("data")) ?? `${mes}-20`;
  if (!valor || !data.startsWith(mes)) voltar("dep=erro");
  await gravarDeposito(mes, valor as number, data);
  revalidatePath("/admin/financeiro");
  voltar("dep=ok");
}

/** Saída sem categoria: escolher uma vez vale para todas as próximas com o mesmo nome. */
/** Extrato do Inter em CSV (até a integração do banco sair). Importar de novo o mesmo período não duplica. */
export async function importarInterAction(form: FormData): Promise<void> {
  await exigirAdmin();
  const mes = String(form.get("mes") ?? "");
  const voltar = (qs: string) => redirect(`/admin/financeiro?mes=${encodeURIComponent(mes)}&${qs}#fechamento`);
  const arquivo = form.get("extrato");
  if (!(arquivo instanceof File) || arquivo.size === 0) voltar("inter=vazio");
  let r: { novas: number };
  try {
    r = await importarExtratoInter(textoDoArquivo(await (arquivo as File).arrayBuffer()));
    await esquecerBalanco();
  } catch (e) {
    console.error("[inter]", e instanceof Error ? e.message.slice(0, 200) : e);
    return voltar("inter=erro");
  }
  revalidatePath("/admin/financeiro");
  voltar(`inter=ok-${r.novas}`);
}

/** "Está certo" numa categoria de saída do mês (tela Todas as contas). Guarda o total: se mudar depois, avisa. */
export async function confirmarCategoriaAction(form: FormData): Promise<void> {
  await exigirAdmin();
  const mes = String(form.get("mes") ?? "");
  const categoria = String(form.get("categoria") ?? "");
  if (!/^\d{4}-\d{2}$/.test(mes) || !categoria) redirect("/admin/caixa/contas");
  if (form.get("desfazer")) await desfazerConfirmacao(mes, categoria);
  else await confirmarCategoria(mes, categoria, Number(form.get("total")) || 0, Number(form.get("itens")) || 0);
  revalidatePath("/admin/caixa/contas");
  redirect(`/admin/caixa/contas?mes=${mes}&conf=ok#saidas`);
}

export async function categorizarAction(form: FormData): Promise<void> {
  await exigirAdmin();
  const mes = String(form.get("mes") ?? "");
  const quem = String(form.get("quem") ?? "").trim();
  const categoria = String(form.get("categoria") ?? "") as Categoria;
  const volta = /^\d{4}-\d{2}$/.test(mes) ? mes : "";
  // a tela "Todas as contas" do Caixa usa o mesmo seletor
  const destino = form.get("volta") === "contas" ? `/admin/caixa/contas?mes=${volta}` : `/admin/financeiro?mes=${volta}`;
  if (!quem || !CATEGORIAS_ESCOLHA.includes(categoria)) redirect(`${destino}&cat=erro#saidas`);
  await gravarRegra(quem, categoria);
  await esquecerBalanco();
  revalidatePath("/admin/financeiro");
  revalidatePath("/admin/caixa/contas");
  redirect(`${destino}&cat=ok#saidas`);
}
