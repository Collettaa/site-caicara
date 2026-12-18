import { type Lancamento, type PagoNoBanco, contasDoMes, hojeSP, lerCaixa, totaisContas } from "@/lib/caixa";
import { financeiroAtivo } from "@/lib/financeiro/asaas";
import type { Conta, LivroContas, Mov } from "@/lib/financeiro/livro-contas";
import { livroContasDoMes } from "@/lib/financeiro/livro-contas-mes";
import { totalPassDoMes } from "@/lib/financeiro/totalpass";

// Aba Caixa (18/12/2026): o livro do dia junta os 3 bancos (Asaas, Inter, Mercado Pago) e o que foi
// lançado à mão, pelo mesmo livro de "Todas as contas" — transferência entre contas aparece, mas não soma.
// Box = Asaas + Inter + Caixa. Mercado Pago é conta mista: coluna própria, fora do "sobrou" do box.

export type DiaCaixa = {
  dia: string;
  porConta: Record<Conta, number>;
  entrou: number;
  saiu: number;
  movimento: number;
  acumulado: number;
  /** Mercado Pago: entrou − saiu do dia (sem as transferências entre contas). */
  mp: number;
  totalpass: number;
  checkins: number;
  /** Movimentos dos bancos no dia (inclui entre contas, que aparecem apagados). */
  movs: Mov[];
  /** Lançados à mão (para poder apagar). */
  lancamentos: Lancamento[];
};

const c = (v: number) => Math.round(v * 100) / 100 + 0;
const diasNoMes = (mes: string) => new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5, 7), 0)).getUTCDate();
const ehEntrada = (m: Mov) => m.natureza === "entrada" || (m.natureza === "ajuste" && m.valor > 0);
const ehSaida = (m: Mov) => m.natureza === "saida" || m.natureza === "taxa" || (m.natureza === "ajuste" && m.valor < 0);

export function diasDoCaixa(
  mes: string,
  hoje: string,
  livro: Pick<LivroContas, "movimentos">,
  lancamentos: Lancamento[],
  totalpass: { porDia: number[]; repasse: number[] } | null,
): DiaCaixa[] {
  if (`${mes}-01` > hoje) return [];
  const ultimo = hoje.startsWith(mes) ? Number(hoje.slice(8, 10)) : diasNoMes(mes);
  let acumulado = 0;
  const out: DiaCaixa[] = [];
  for (let n = 1; n <= ultimo; n++) {
    const dia = `${mes}-${String(n).padStart(2, "0")}`;
    const doDia = livro.movimentos.filter((m) => m.data === dia);
    const box = doDia.filter((m) => m.conta !== "mp");
    const porConta: Record<Conta, number> = { asaas: 0, inter: 0, mp: 0, caixa: 0 };
    for (const m of doDia) if (ehEntrada(m)) porConta[m.conta] = c(porConta[m.conta] + m.valor);
    const entrou = c(box.filter(ehEntrada).reduce((t, m) => t + m.valor, 0));
    const saiu = c(-box.filter(ehSaida).reduce((t, m) => t + m.valor, 0));
    const movimento = c(entrou - saiu);
    acumulado = c(acumulado + movimento);
    const mp = c(doDia.filter((m) => m.conta === "mp" && (ehEntrada(m) || ehSaida(m))).reduce((t, m) => t + m.valor, 0));
    out.push({
      dia,
      porConta,
      entrou,
      saiu,
      movimento,
      acumulado,
      mp,
      totalpass: c(totalpass?.repasse[n - 1] ?? 0),
      checkins: totalpass?.porDia[n - 1] ?? 0,
      movs: doDia.filter((m) => m.conta !== "caixa"),
      lancamentos: lancamentos.filter((l) => l.data === dia).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm)),
    });
  }
  return out;
}

export function somaCaixa(dias: DiaCaixa[]) {
  const s = (f: (d: DiaCaixa) => number) => c(dias.reduce((t, d) => t + f(d), 0));
  return {
    asaas: s((d) => d.porConta.asaas),
    inter: s((d) => d.porConta.inter),
    caixa: s((d) => d.porConta.caixa),
    entrou: s((d) => d.entrou),
    saiu: s((d) => d.saiu),
    mp: s((d) => d.mp),
    totalpass: s((d) => d.totalpass),
    checkins: s((d) => d.checkins),
    resultado: c(s((d) => d.entrou) - s((d) => d.saiu)),
  };
}

/** Saídas reais dos bancos do box no mês, para as contas darem baixa sozinhas. */
export function saidasParaContas(livro: Pick<LivroContas, "movimentos">): PagoNoBanco[] {
  return livro.movimentos
    .filter((m) => m.valor < 0 && m.natureza === "saida" && (m.conta === "asaas" || m.conta === "inter"))
    .map((m) => ({ data: m.data, conta: m.conta === "asaas" ? "Asaas" : "Inter", quem: m.quem, valor: c(-m.valor) }));
}

/** Tudo que a aba Caixa precisa do mês. */
export async function livroCompleto(mes: string, { recarregar = false } = {}) {
  const hoje = hojeSP();
  const [dados, tp, { livro, asaasErro: semAsaas }] = await Promise.all([lerCaixa(), totalPassDoMes(mes), livroContasDoMes(mes, { recarregar })]);
  const asaasErro = !financeiroAtivo()
    ? "Chave do Asaas não configurada no servidor: o Asaas não aparece."
    : semAsaas
      ? "O Asaas não respondeu agora: a tabela está sem ele. Toque em Atualizar daqui a pouco."
      : null;
  const dias = diasDoCaixa(mes, hoje, livro, dados.lancamentos, { porDia: tp.porDia, repasse: tp.repassePorDia });
  const contas = totaisContas(contasDoMes(dados, mes, hoje, saidasParaContas(livro)));
  const saldos = Object.fromEntries(livro.contas.map((r) => [r.conta, r.saldoFinal])) as Partial<Record<Conta, number | null>>;
  return {
    hoje,
    dias,
    soma: somaCaixa(dias),
    contas,
    asaasErro,
    saldos,
    retiradas: livro.box.retiradas,
    aportes: livro.box.aportes,
    alertas: livro.checagens.filter((x) => !x.ok).length,
    totalpassImportado: tp.checkins > 0,
    livro,
  };
}

/** CSV do Caixa: todas as linhas de todas as contas (separador ;, decimal com vírgula). */
export function caixaCsv(livro: Pick<LivroContas, "movimentos">): string {
  const num = (v: number) => v.toFixed(2).replace(".", ",");
  const esc = (s: string) => (/[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const linhas = [["data", "conta", "natureza", "o_que", "quem", "valor"].join(";")];
  for (const m of livro.movimentos) linhas.push([m.data, m.conta, m.natureza, esc(m.rotulo), esc(m.quem), num(m.valor)].join(";"));
  return `﻿${linhas.join("\n")}\n`;
}
