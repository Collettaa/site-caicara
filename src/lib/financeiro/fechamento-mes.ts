import { lerCaixa } from "@/lib/caixa";
import { financeiroDoMes } from "@/lib/financeiro/asaas";
import { lerDepositos, mesVizinho, montarFechamento } from "@/lib/financeiro/fechamento";
import { lerRegras } from "@/lib/financeiro/movimentos";
import { totalPassDoMes } from "@/lib/financeiro/totalpass";

/** Fechamento do mês com todas as fontes — o mesmo para a tela e para o CSV. Lança se o Asaas não responder. */
export async function fechamentoDoMes(mes: string, { recarregar = false } = {}) {
  const [tp, tpAnterior, caixa, depositos, regras, dados] = await Promise.all([
    totalPassDoMes(mes),
    totalPassDoMes(mesVizinho(mes, -1)),
    lerCaixa(),
    lerDepositos(),
    lerRegras(),
    financeiroDoMes(mes, { recarregar }),
  ]);
  const fechamento = montarFechamento({
    mes,
    asaas: dados.resumo,
    lancamentos: caixa.lancamentos,
    contas: caixa.contas,
    regras,
    depositos,
    previstoReferente: tpAnterior.previsto,
    previstoDoMes: tp.previsto,
    checkinsDoMes: tp.checkins,
  });
  return { fechamento, dados, tp };
}
