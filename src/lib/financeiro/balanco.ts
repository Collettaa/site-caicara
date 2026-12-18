import { armazem } from "@/lib/armazem";
import { hojeSP } from "@/lib/financeiro/asaas";
import { fechamentoDoMes } from "@/lib/financeiro/fechamento-mes";

// Balanço mês a mês do box (Entrou · Saiu · Ficou), a partir do mesmo fechamento da aba Financeiro.
// O Asaas só tem histórico desde mai/2026. Mês fechado fica guardado em /app/data/balanco-meses.json
// e é refeito 1 vez por dia; o mês corrente vem sempre do Asaas (cache de 5 min).

export const PRIMEIRO_MES_ASAAS = "2026-05";

export type MesBox = {
  mes: string;
  entrou: number;
  taxas: number;
  saiu: number;
  resultado: number;
  /** Foi para a conta do Gabriel / entre contas: fora do resultado. */
  fora: number;
  /** Só o Pix do Asaas para o Gabriel: é o que deve chegar no Mercado Pago. */
  gabrielAsaas: number;
  porCategoria: { nome: string; valor: number }[];
  em: number;
};

const guarda = armazem<{ meses: Record<string, MesBox> }>("balanco-meses.json", () => ({ meses: {} }));
const DIA_MS = 24 * 60 * 60 * 1000;

/** Extrato novo (Inter) muda meses fechados: refaz tudo na próxima abertura. */
export const esquecerBalanco = () => guarda.alterar((d) => { d.meses = {}; });

export function mesesEntre(de: string, ate: string): string[] {
  const out: string[] = [];
  let [a, m] = de.split("-").map(Number);
  const [aa, mm] = ate.split("-").map(Number);
  while (a < aa || (a === aa && m <= mm)) {
    out.push(`${a}-${String(m).padStart(2, "0")}`);
    m++;
    if (m > 12) { m = 1; a++; }
  }
  return out;
}

async function calcular(mes: string): Promise<MesBox> {
  const { fechamento: f } = await fechamentoDoMes(mes);
  return {
    mes,
    entrou: f.entrou,
    taxas: f.taxas,
    saiu: f.saiu,
    resultado: f.resultado,
    fora: f.fora.reduce((t, b) => t + b.valor, 0),
    gabrielAsaas: f.fora.flatMap((b) => b.itens).filter((s) => s.conta === "asaas" && s.categoria === "gabriel").reduce((t, s) => t + s.valor, 0),
    porCategoria: f.saidas.map((b) => ({ nome: b.nome, valor: b.valor })),
    em: Date.now(),
  };
}

/** Meses do box de mai/2026 até hoje. Um mês que falhar no Asaas volta da guarda (ou fica de fora). */
export async function balancoBox(): Promise<{ meses: MesBox[]; falhou: string[] }> {
  const atual = hojeSP().slice(0, 7);
  const { meses: guardados } = await guarda.ler();
  const meses: MesBox[] = [];
  const falhou: string[] = [];
  // um mês por vez: não dispara dezenas de chamadas juntas no Asaas
  for (const mes of mesesEntre(PRIMEIRO_MES_ASAAS, atual)) {
    const g = guardados[mes];
    if (mes !== atual && g && Date.now() - g.em < DIA_MS) { meses.push(g); continue; }
    try {
      const novo = await calcular(mes);
      meses.push(novo);
      if (mes !== atual) await guarda.alterar((d) => { d.meses[mes] = novo; });
    } catch {
      if (g) meses.push(g);
      else falhou.push(mes);
    }
  }
  return { meses, falhou };
}
