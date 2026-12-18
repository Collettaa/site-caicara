import { armazem } from "@/lib/armazem";
import { lerCaixa } from "@/lib/caixa";
import { hojeSP } from "@/lib/financeiro/asaas";
import { fechamentoDoMes } from "@/lib/financeiro/fechamento-mes";
import { lerInter } from "@/lib/financeiro/inter";
import { type LivroContas, montarLivroContas } from "@/lib/financeiro/livro-contas";
import { mercadoPagoDoMes } from "@/lib/financeiro/mercadopago";
import { SALARIO_GABRIEL, lerRegras } from "@/lib/financeiro/movimentos";
import type { Fechamento } from "@/lib/financeiro/fechamento";

/** Livro de todas as contas do mês, com as fontes reais. Asaas fora do ar = livro sem o Asaas (e avisa). */
export async function livroContasDoMes(mes: string, { recarregar = false } = {}): Promise<{ livro: LivroContas; fechamento: Fechamento | null; asaasErro: boolean }> {
  const [caixa, regras, inter, mp] = await Promise.all([lerCaixa(), lerRegras(), lerInter(), mercadoPagoDoMes(mes).catch(() => null)]);
  let fechamento: Fechamento | null = null;
  let asaas = null;
  try {
    const r = await fechamentoDoMes(mes, { recarregar });
    fechamento = r.fechamento;
    asaas = { extrato: r.dados.extrato, nomePorPagamento: r.dados.nomePorPagamento, saldoAgora: r.dados.saldo, caiuNaConta: r.dados.resumo.caiuNaConta };
  } catch (e) {
    console.error("[livro-contas]", e instanceof Error ? e.message.slice(0, 200) : e);
  }
  const livro = montarLivroContas({
    mes,
    regras,
    hoje: hojeSP(),
    asaas,
    inter: { linhas: inter.linhas, ate: inter.ate },
    mp: mp && { linhas: mp.linhas, saldoInicial: mp.saldoInicial, saldoFinal: mp.saldoFinal, atualizadoEm: mp.atualizadoEm },
    lancamentos: caixa.lancamentos,
    fechamento: fechamento && { saiu: fechamento.saiu, taxas: fechamento.taxas, salario: SALARIO_GABRIEL },
  });
  return { livro, fechamento, asaasErro: asaas === null };
}

// ---- "Está certo": ele confirma cada categoria de saída do mês ----

export type Confirmacao = { total: number; itens: number; em: string };
const conf = armazem<Record<string, Record<string, Confirmacao>>>("conferencia-saidas.json", () => ({}));
export const lerConfirmacoes = async (mes: string) => (await conf.ler())[mes] ?? {};

export function confirmarCategoria(mes: string, categoria: string, total: number, itens: number) {
  return conf.alterar((d) => {
    d[mes] = { ...(d[mes] ?? {}), [categoria]: { total, itens, em: new Date().toISOString() } };
  });
}

export function desfazerConfirmacao(mes: string, categoria: string) {
  return conf.alterar((d) => {
    if (d[mes]) delete d[mes][categoria];
  });
}
