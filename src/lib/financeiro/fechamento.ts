import { armazem } from "@/lib/armazem";
import type { Conta, Forma, Lancamento } from "@/lib/caixa";
import type { SaidaExtrato } from "@/lib/financeiro/resumo";
import { type LinhaInter, tipoEntradaInter } from "@/lib/financeiro/inter";
import {
  type BlocoCategoria,
  type Categoria,
  FORA_DO_RESULTADO,
  type Regra,
  SALARIO_GABRIEL,
  type Saida,
  categorizar,
  contraparte,
  porCategoria,
} from "@/lib/financeiro/movimentos";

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
  /** Entrou − taxas (antes das saídas). */
  liquido: number;
  /** Entradas do Inter no mês (TotalPass vai em totalpass.deposito). null = extrato do Inter sem dados do mês. */
  inter: { recebido: number; wellhub: number; aportes: number; recebidos: { data: string; quem: string; valor: number }[] } | null;
  /** Saídas do box por categoria (Pix do Asaas e do Inter, saídas do Caixa, salário fixo). */
  saidas: BlocoCategoria[];
  saiu: number;
  /** Fora do resultado: conta do Gabriel, entre contas da empresa, pessoal. */
  fora: BlocoCategoria[];
  semCategoria: Saida[];
  /** Entrou − taxas − saiu. */
  resultado: number;
};

const GRUPO_CATEGORIA: Record<Conta["grupo"], Categoria> = { equipe: "equipe", casa: "casa", outros: "outros" };

export function montarFechamento(p: {
  mes: string;
  asaas: { pago: number; taxas: number; taxaAntecipacao: number; saidas?: SaidaExtrato[] } | null;
  lancamentos: (Pick<Lancamento, "data" | "tipo" | "forma" | "valor"> & Partial<Pick<Lancamento, "descricao" | "contaId">>)[];
  contas?: Pick<Conta, "id" | "grupo">[];
  regras?: Regra[];
  depositos: Depositos;
  previstoReferente: number;
  previstoDoMes: number;
  checkinsDoMes: number;
  inter?: LinhaInter[];
}): Fechamento {
  const balcao: Record<Forma, number> = { dinheiro: 0, pix: 0, maquininha: 0, banco: 0 };
  for (const l of p.lancamentos) {
    if (l.tipo === "entrada" && l.data.startsWith(p.mes)) balcao[l.forma] = c(balcao[l.forma] + l.valor);
  }
  const regras = p.regras ?? [];
  const interMes = (p.inter ?? []).filter((l) => l.data.startsWith(p.mes));
  const inter: Fechamento["inter"] = interMes.length ? { recebido: 0, wellhub: 0, aportes: 0, recebidos: [] } : null;
  const tp = { valor: 0, data: "" };
  for (const l of interMes) {
    if (l.valor <= 0 || !inter) continue;
    const tipo = tipoEntradaInter(l.quem, regras);
    if (tipo === "totalpass") {
      tp.valor = c(tp.valor + l.valor);
      tp.data ||= l.data;
    }
    else if (tipo === "wellhub") inter.wellhub = c(inter.wellhub + l.valor);
    else if (tipo === "aporte") inter.aportes = c(inter.aportes + l.valor);
    else if (tipo === "recebido") {
      inter.recebido = c(inter.recebido + l.valor);
      inter.recebidos.push({ data: l.data, quem: l.quem, valor: l.valor });
    }
  }
  const tpInter: DepositoTP | null = tp.valor > 0 ? { ...tp, em: "inter" } : null;
  // Depósito digitado à mão vale por cima do que veio no extrato do Inter.
  const deposito = p.depositos[p.mes] ?? tpInter;
  const asaas = p.asaas ? { pago: c(p.asaas.pago), taxas: c(p.asaas.taxas), antecipacao: c(p.asaas.taxaAntecipacao) } : null;
  const entrou = c(
    (asaas?.pago ?? 0) + Object.values(balcao).reduce((t, v) => t + v, 0) + (deposito?.valor ?? 0) + (inter ? inter.recebido + inter.wellhub : 0),
  );
  const taxas = c((asaas?.taxas ?? 0) + (asaas?.antecipacao ?? 0));

  const grupoDe = new Map((p.contas ?? []).map((x) => [x.id, x.grupo]));
  const todas: Saida[] = [];
  for (const s of p.asaas?.saidas ?? []) {
    if (!s.data.startsWith(p.mes)) continue;
    const quem = contraparte(s.descricao);
    todas.push({ data: s.data, conta: "asaas", contraparte: quem, valor: s.valor, categoria: categorizar(quem, regras) });
  }
  for (const l of interMes) {
    if (l.valor >= 0) continue;
    todas.push({ data: l.data, conta: "inter", contraparte: l.quem, valor: c(-l.valor), categoria: categorizar(l.quem, regras) });
  }
  for (const l of p.lancamentos) {
    if (l.tipo !== "saida" || !l.data.startsWith(p.mes)) continue;
    const grupo = l.contaId ? grupoDe.get(l.contaId) : undefined;
    // Lançou como saída no Caixa: é do box. A regra dele pode dar categoria melhor que "outras".
    const pelaRegra = categorizar(l.descricao ?? "", regras);
    const categoria: Categoria = grupo ? GRUPO_CATEGORIA[grupo] : pelaRegra === "sem" ? "outros" : pelaRegra;
    todas.push({ data: l.data, conta: "caixa", contraparte: l.descricao || "Saída do Caixa", valor: l.valor, categoria });
  }
  todas.push({ data: `${p.mes}-01`, conta: "caixa", contraparte: "Salário do Gabriel", valor: SALARIO_GABRIEL, categoria: "salario" });

  const doBox = todas.filter((s) => !FORA_DO_RESULTADO.has(s.categoria));
  const saidas = porCategoria(doBox);
  const saiu = c(doBox.reduce((t, s) => t + s.valor, 0));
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
    inter,
    entrou,
    taxas,
    liquido: c(entrou - taxas),
    saidas,
    saiu,
    fora: porCategoria(todas.filter((s) => FORA_DO_RESULTADO.has(s.categoria))),
    semCategoria: doBox.filter((s) => s.categoria === "sem"),
    resultado: c(entrou - taxas - saiu),
  };
}

/** CSV do fechamento (fonte do skill fechar-mes): entradas por fonte, taxas, cada saída com categoria e o que ficou fora. */
export function fechamentoCsv(f: Fechamento): string {
  const num = (v: number) => v.toFixed(2).replace(".", ",");
  const esc = (s: string) => (/[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const linhas = [["tipo", "data", "conta", "categoria", "quem", "valor"].join(";")];
  if (f.asaas) linhas.push(["entrada", f.mes, "asaas", "Pago no Asaas", "", num(f.asaas.pago)].join(";"));
  for (const [forma, v] of Object.entries(f.balcao)) if (v) linhas.push(["entrada", f.mes, "caixa", `Balcão: ${forma}`, "", num(v)].join(";"));
  if (f.totalpass.deposito) linhas.push(["entrada", f.totalpass.deposito.data, "banco", "Depósito TotalPass", `referente a ${f.totalpass.referente}`, num(f.totalpass.deposito.valor)].join(";"));
  if (f.inter?.wellhub) linhas.push(["entrada", f.mes, "inter", "Wellhub (Gympass)", "", num(f.inter.wellhub)].join(";"));
  for (const r of f.inter?.recebidos ?? []) linhas.push(["entrada", r.data, "inter", "Pix recebido no Inter", esc(r.quem), num(r.valor)].join(";"));
  if (f.taxas) linhas.push(["taxa", f.mes, "asaas", "Taxas e antecipação", "", num(-f.taxas)].join(";"));
  for (const b of f.saidas) for (const s of b.itens) linhas.push(["saida", s.data, s.conta, b.nome, esc(s.contraparte), num(-s.valor)].join(";"));
  for (const b of f.fora) for (const s of b.itens) linhas.push(["fora_do_resultado", s.data, s.conta, b.nome, esc(s.contraparte), num(-s.valor)].join(";"));
  linhas.push(["resultado", f.mes, "", "Entrou − taxas − saiu", "", num(f.resultado)].join(";"));
  return `﻿${linhas.join("\n")}\n`;
}
