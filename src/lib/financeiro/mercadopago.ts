import { promises as fs } from "node:fs";
import path from "node:path";

// Mercado Pago (conta do Gabriel, mista: box + pessoal). Só leitura.
// O robô mp_sync.py na VPS baixa o relatório de liberações todo dia às 6h e grava
// /app/data/mercadopago/AAAA-MM.json. O site só lê: não guarda token do MP.
// O MP não informa para quem foi o Pix enviado; o Pix recebido vem só com o banco de origem.

export type TipoMP =
  | "veio_asaas" // Pix do Asaas para a conta do Gabriel: dinheiro do box
  | "recebido" // Pix de outro banco (aluno, pessoal...)
  | "deposito" // dinheiro colocado (boleto, cartão)
  | "rendimento"
  | "pix_enviado" // saída sem nome
  | "pagamento" // pagamento com o saldo (QR, link)
  | "estorno"
  | "reserva"
  | "outro";

export type LinhaMP = { data: string; valor: number; tipo: TipoMP; nome: string | null; id: string };
export type MesMP = { mes: string; atualizadoEm: string; saldoInicial: number | null; saldoFinal: number | null; linhas: LinhaMP[] };

export type ResumoMP = {
  mes: string;
  atualizadoEm: string;
  saldoInicial: number | null;
  saldoFinal: number | null;
  veioDoAsaas: number;
  recebido: number;
  /** Tudo que entrou, inclusive o que veio do Asaas. */
  entrou: number;
  /** Tudo que saiu (valor positivo). */
  saiu: number;
  saiuSemNome: number;
  pagamentos: number;
  linhas: LinhaMP[];
};

const pasta = () => path.join(process.env.DATA_DIR ?? path.join(process.cwd(), "data"), "mercadopago");
const centavos = (v: number) => Math.round(v * 100) / 100;

export function resumirMP(doc: MesMP): ResumoMP {
  const soma = (f: (l: LinhaMP) => boolean) => centavos(doc.linhas.filter(f).reduce((t, l) => t + l.valor, 0));
  return {
    mes: doc.mes,
    atualizadoEm: doc.atualizadoEm,
    saldoInicial: doc.saldoInicial,
    saldoFinal: doc.saldoFinal,
    veioDoAsaas: soma((l) => l.tipo === "veio_asaas"),
    recebido: soma((l) => l.tipo === "recebido"),
    entrou: soma((l) => l.valor > 0),
    saiu: -soma((l) => l.valor < 0),
    saiuSemNome: -soma((l) => l.tipo === "pix_enviado"),
    pagamentos: -soma((l) => l.tipo === "pagamento"),
    linhas: doc.linhas,
  };
}

/** Mês do MP, ou null se o robô ainda não gravou (MP não conectado ou mês sem movimento). */
export async function mercadoPagoDoMes(mes: string): Promise<ResumoMP | null> {
  if (!/^\d{4}-\d{2}$/.test(mes)) return null;
  try {
    const bruto = await fs.readFile(path.join(pasta(), `${mes}.json`), "utf8");
    return resumirMP(JSON.parse(bruto) as MesMP);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** Todos os meses que o robô já gravou, do mais antigo ao mais novo. */
export async function mesesMP(): Promise<ResumoMP[]> {
  let nomes: string[];
  try {
    nomes = await fs.readdir(pasta());
  } catch {
    return [];
  }
  const meses = nomes.filter((n) => /^\d{4}-\d{2}\.json$/.test(n)).map((n) => n.slice(0, 7)).sort();
  const todos = await Promise.all(meses.map(mercadoPagoDoMes));
  return todos.filter((x): x is ResumoMP => x !== null);
}
