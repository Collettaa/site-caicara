import { armazem } from "@/lib/armazem";

// Saídas do mês com categoria (Gabriel, 17/12/2026).
// Todo Pix que sai do Asaas vem no extrato como TRANSFER: antes tudo era tratado como
// "transferência para o banco", inclusive luz, Telefônica e pagamento a pessoas.
// Regras:
//  - ida para a própria empresa (C F CAICARA) = transferência entre contas, não é saída;
//  - ida para o Gabriel = foi para a conta dele, de onde ele paga conta do box. Não é despesa
//    (o detalhe aparece quando o Mercado Pago estiver ligado). O salário dele entra fixo: R$ 1.500;
//  - "pessoal" = não é do box, fica fora do resultado;
//  - o que nenhuma regra reconhece fica "sem categoria", mas é saída do box até ele dizer o contrário.

export type Categoria =
  | "equipe"
  | "aluguel"
  | "agua_luz"
  | "telefone"
  | "material"
  | "loja"
  | "casa"
  | "imposto"
  | "sistemas"
  | "outros"
  | "salario"
  | "pessoal"
  | "interna"
  | "gabriel"
  | "sem";

export const NOME_CATEGORIA: Record<Categoria, string> = {
  equipe: "Equipe",
  aluguel: "Aluguel e condomínio",
  agua_luz: "Água e luz",
  telefone: "Celular e internet",
  material: "Material e manutenção",
  loja: "Compras da loja",
  casa: "Box e contas da casa",
  imposto: "Impostos",
  sistemas: "Sistemas e apps",
  outros: "Outras saídas",
  salario: "Salário do Gabriel (fixo)",
  pessoal: "Pessoal (não é do box)",
  interna: "Transferência entre contas da empresa",
  gabriel: "Foi para a conta do Gabriel",
  sem: "Sem categoria",
};

/** O que ele pode escolher no seletor das saídas sem categoria. */
export const CATEGORIAS_ESCOLHA: Categoria[] = ["equipe", "aluguel", "agua_luz", "telefone", "imposto", "sistemas", "material", "loja", "outros", "pessoal", "gabriel", "interna"];

/** Não entram no "saiu" do box. */
export const FORA_DO_RESULTADO = new Set<Categoria>(["pessoal", "interna", "gabriel"]);

export const SALARIO_GABRIEL = 1500;

/** conta "mp": regra só do Mercado Pago (conta mista): marca a saída como do box. */
export type Regra = { contem: string; categoria: Categoria; em?: string; conta?: "mp" };

export const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

/** Só o que é certo pelo nome. Pessoa e loja ele marca no seletor (vira regra dele). */
export const REGRAS_PADRAO: Regra[] = [
  { contem: "c f caicara", categoria: "interna" },
  { contem: "gabriel coll", categoria: "gabriel" },
  { contem: "cpfl", categoria: "agua_luz" },
  { contem: "sabesp", categoria: "agua_luz" },
  { contem: "telefonica", categoria: "telefone" },
  { contem: "claro", categoria: "telefone" },
  { contem: "surf telecom", categoria: "telefone" },
  { contem: "receita federal", categoria: "imposto" },
  { contem: "nota control", categoria: "sistemas" },
  { contem: "next fit", categoria: "sistemas" },
  { contem: "estorno", categoria: "outros" },
];

/** "Transação via Pix com chave para André Collet" → "André Collet". */
export function contraparte(descricao: string | null | undefined): string {
  const t = String(descricao ?? "").replace(/\s+/g, " ").trim();
  const m = t.match(/\bpara\s+(.+)$/i);
  return (m ? m[1] : t).trim() || "—";
}

/** Regras dele primeiro (a última gravada vale), depois as padrão. */
export function categorizar(texto: string, regras: Regra[]): Categoria {
  const t = semAcento(texto);
  for (const r of [...regras].reverse()) if (!r.conta && r.contem && t.includes(semAcento(r.contem))) return r.categoria;
  for (const r of REGRAS_PADRAO) if (t.includes(r.contem)) return r.categoria;
  return "sem";
}

export type Saida = {
  data: string;
  conta: "asaas" | "caixa" | "inter";
  /** Quem recebeu (ou a descrição do lançamento). */
  contraparte: string;
  /** Positivo = saiu. Estorno de Pix entra negativo. */
  valor: number;
  categoria: Categoria;
};

const c = (v: number) => Math.round(v * 100) / 100;

export type BlocoCategoria = { categoria: Categoria; nome: string; valor: number; itens: Saida[] };

/** Agrupa por categoria, maior primeiro. */
export function porCategoria(saidas: Saida[]): BlocoCategoria[] {
  const m = new Map<Categoria, BlocoCategoria>();
  for (const s of saidas) {
    const b = m.get(s.categoria) ?? { categoria: s.categoria, nome: NOME_CATEGORIA[s.categoria], valor: 0, itens: [] };
    b.valor = c(b.valor + s.valor);
    b.itens.push(s);
    m.set(s.categoria, b);
  }
  for (const b of m.values()) b.itens.sort((x, y) => x.data.localeCompare(y.data));
  return [...m.values()].sort((a, b) => b.valor - a.valor);
}

// ---- Regras gravadas pelo seletor ----

const loja = armazem<{ regras: Regra[] }>("categorias.json", () => ({ regras: [] }));
export const lerRegras = async () => (await loja.ler()).regras;

export function gravarRegra(contem: string, categoria: Categoria, conta?: "mp") {
  const chave = semAcento(contem).slice(0, 80);
  return loja.alterar((d) => {
    d.regras = d.regras.filter((r) => semAcento(r.contem) !== chave || r.conta !== conta);
    if (chave) d.regras.push({ contem: chave, categoria, em: new Date().toISOString(), ...(conta ? { conta } : {}) });
  });
}
