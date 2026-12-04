import { armazem } from "@/lib/armazem";
import type { Forma, Lancamento } from "@/lib/caixa";

// Resumo do mês no topo do Financeiro (Gabriel, 04/12/2026): quanto entrou de cada fonte, quanto
// ficou de taxa e o que ainda vai cair.
// Regras do CLAUDE.md: check-in da TotalPass é PREVISTO, nunca caixa. Caixa da TotalPass é o depósito,
// que cai no dia 20 do mês seguinte (check-ins de outubro → depósito em 20/11). O depósito é digitado
// aqui até o Inter estar conectado.

export type DepositoTP = { valor: number; data: string; em: string };
type Depositos = Record<string, DepositoTP>; // chave = mês em que o dinheiro CAIU (AAAA-MM)

const loja = armazem<Depositos>("totalpass-depositos.json", () => ({}));
export const lerDepositos = loja.ler;

export function gravarDeposito(mes: string, valor: number, data: string) {
  return loja.alterar((d) => {
    d[mes] = { valor, data, em: new Date().toISOString() };
  });
}

export function apagarDeposito(mes: string) {
  return loja.alterar((d) => {
    delete d[mes];
  });
}

const c = (v: number) => Math.round(v * 100) / 100;

export function mesVizinho(mes: string, passo: number) {
  const [a, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1 + passo, 1)).toISOString().slice(0, 7);
}

export type Fechamento = {
  mes: string;
  asaas: { pago: number; taxas: number; antecipacao: number } | null;
  balcao: Record<Forma, number>;
  totalpass: {
    /** Depósito que caiu neste mês (referente aos check-ins do mês anterior). */
    deposito: DepositoTP | null;
    referente: string;
    previstoReferente: number;
    diferenca: number | null;
    /** Check-ins deste mês: cai no dia 20 do mês que vem. */
    previstoDoMes: number;
    checkinsDoMes: number;
    caiEm: string;
  };
  entrou: number;
  taxas: number;
  liquido: number;
};

export function montarFechamento(p: {
  mes: string;
  asaas: { pago: number; taxas: number; taxaAntecipacao: number } | null;
  lancamentos: Pick<Lancamento, "data" | "tipo" | "forma" | "valor">[];
  depositos: Depositos;
  previstoReferente: number;
  previstoDoMes: number;
  checkinsDoMes: number;
}): Fechamento {
  const balcao: Record<Forma, number> = { dinheiro: 0, pix: 0, maquininha: 0, banco: 0 };
  for (const l of p.lancamentos) {
    if (l.tipo === "entrada" && l.data.startsWith(p.mes)) balcao[l.forma] = c(balcao[l.forma] + l.valor);
  }
  const deposito = p.depositos[p.mes] ?? null;
  const asaas = p.asaas ? { pago: c(p.asaas.pago), taxas: c(p.asaas.taxas), antecipacao: c(p.asaas.taxaAntecipacao) } : null;
  const entrou = c((asaas?.pago ?? 0) + Object.values(balcao).reduce((t, v) => t + v, 0) + (deposito?.valor ?? 0));
  const taxas = c((asaas?.taxas ?? 0) + (asaas?.antecipacao ?? 0));
  return {
    mes: p.mes,
    asaas,
    balcao,
    totalpass: {
      deposito,
      referente: mesVizinho(p.mes, -1),
      previstoReferente: c(p.previstoReferente),
      diferenca: deposito ? c(deposito.valor - p.previstoReferente) : null,
      previstoDoMes: c(p.previstoDoMes),
      checkinsDoMes: p.checkinsDoMes,
      caiEm: `${mesVizinho(p.mes, 1)}-20`,
    },
    entrou,
    taxas,
    liquido: c(entrou - taxas),
  };
}
