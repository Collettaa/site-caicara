import { armazem } from "@/lib/armazem";
import { type Regra, categorizar, semAcento } from "@/lib/financeiro/movimentos";

// Banco Inter PJ (conta do box): aluguel, equipe, imposto e o depósito da TotalPass passam por aqui.
// Até a integração do Inter sair (pedida em 18/12/2026, até 30 dias), entra pelo extrato em CSV que ele
// baixa no Internet Banking (Extrato → Exportar → CSV) e sobe na aba Financeiro. Importar de novo um
// período que já está aqui não duplica: a linha é reconhecida por data + descrição + valor + saldo.

export type LinhaInter = { data: string; descricao: string; quem: string; valor: number; saldo: number | null };
export type TipoEntradaInter = "interna" | "totalpass" | "wellhub" | "aporte" | "recebido";

type Guardado = { linhas: LinhaInter[]; saldo: number | null; ate: string | null; importadoEm: string | null };
const loja = armazem<Guardado>("inter.json", () => ({ linhas: [], saldo: null, ate: null, importadoEm: null }));
export const lerInter = loja.ler;

const numero = (s: string) => {
  const t = s.trim().replace(/\./g, "").replace(",", ".");
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};
const dataIso = (s: string) => {
  const m = s.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
};

/** 'Pix enviado: "Cp :24313102-Fulana"' → "Fulana"; 'Transferencia recebida: "745 1 3727 EMPRESA"' → "EMPRESA". */
export function quemDoInter(descricao: string): string {
  const dentro = descricao.match(/"(.+)"/)?.[1] ?? descricao;
  const pix = dentro.match(/Cp\s*:\s*\d+-(.+)$/i);
  if (pix) return pix[1].trim();
  const ted = dentro.match(/^\d+\s+\d+\s+\d+\s+(.+)$/);
  return (ted ? ted[1] : dentro).trim();
}

/** Lê o CSV do extrato do Inter (separador ";", valores 1.234,56). Lança se não parecer o extrato. */
export function lerExtratoInter(texto: string): { linhas: LinhaInter[]; saldo: number | null } {
  const linhas = texto.replace(/^﻿/, "").split(/\r?\n/);
  const cabecalho = linhas.findIndex((l) => semAcento(l).startsWith("data lancamento;"));
  if (cabecalho < 0) throw new Error("Não é o extrato do Inter (falta a linha 'Data Lançamento;Descrição;Valor;Saldo').");
  const saldoLinha = linhas.slice(0, cabecalho).find((l) => semAcento(l).startsWith("saldo"));
  const out: LinhaInter[] = [];
  for (const l of linhas.slice(cabecalho + 1)) {
    const partes = l.split(";");
    if (partes.length < 3) continue;
    const data = dataIso(partes[0]);
    const valor = numero(partes[partes.length - 2]);
    if (!data || valor === null) continue;
    const descricao = partes.slice(1, partes.length - 2).join(";").trim();
    out.push({ data, descricao, quem: quemDoInter(descricao), valor, saldo: numero(partes[partes.length - 1]) });
  }
  return { linhas: out, saldo: saldoLinha ? numero(saldoLinha.split(";")[1] ?? "") : null };
}

/** Bytes do arquivo → texto: o Inter manda UTF-8; planilha salva no Excel pode vir em Windows-1252. */
export function textoDoArquivo(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

const chave = (l: LinhaInter) => `${l.data}|${l.descricao}|${l.valor}|${l.saldo}`;

export async function importarExtratoInter(texto: string) {
  const { linhas, saldo } = lerExtratoInter(texto);
  if (!linhas.length) throw new Error("Extrato sem lançamentos.");
  return loja.alterar((d) => {
    const vistas = new Set(d.linhas.map(chave));
    const novas = linhas.filter((l) => !vistas.has(chave(l)));
    d.linhas = [...d.linhas, ...novas].sort((a, b) => a.data.localeCompare(b.data));
    const ultima = linhas.at(-1)!.data;
    if (!d.ate || ultima >= d.ate) {
      d.ate = ultima;
      d.saldo = saldo;
    }
    d.importadoEm = new Date().toISOString();
    return { novas: novas.length, total: linhas.length, de: linhas[0].data, ate: ultima };
  });
}

/** O que entrou no Inter: só "totalpass", "wellhub" e "recebido" contam como entrada do box. */
export function tipoEntradaInter(quem: string, regras: Regra[] = []): TipoEntradaInter {
  const t = semAcento(quem);
  if (t.includes("total pass") || t.includes("totalpass")) return "totalpass";
  if (t.includes("gpbr") || t.includes("gympass") || t.includes("wellhub")) return "wellhub";
  const cat = categorizar(quem, regras);
  if (cat === "interna") return "interna"; // veio do Asaas (C F CAICARA)
  // Gabriel ou pessoa marcada como "pessoal" cobrindo a conta: não é faturamento do box
  if (cat === "gabriel" || cat === "pessoal") return "aporte";
  return "recebido";
}
