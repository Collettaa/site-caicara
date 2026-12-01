import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { InscricaoBambu } from "@/lib/corrida-bambu";
import type { PasseInscricao } from "@/lib/passe-treinao";

// Funil de quem se inscreveu no Treinão do Bambu (Gabriel, 01/12/2026): mensagem do bônus enviada →
// agendou a aula grátis no /passe → veio → matriculou. "Enviada" sai do log do disparo
// (/app/data/envio-corrida.log, linhas "<iso> enviado <numero> ..."); "veio" e "matriculou" o Gabriel
// marca no admin (corrida-funil.jsonl, vale a última marcação de cada número).

const dir = path.join(process.cwd(), "data");
const arquivoMarcas = path.join(dir, "corrida-funil.jsonl");
const arquivoLog = path.join(dir, "envio-corrida.log");

export const etapas = ["veio", "matriculou", "nao"] as const;
export type Etapa = (typeof etapas)[number];

export interface LinhaFunil {
  nome: string;
  whatsapp: string;
  enviada: boolean;
  passe?: { data: string; hora: string };
  etapa?: Etapa;
}

/** Compara números com e sem 55/9 da frente: os 10 últimos dígitos bastam (DDD + número). */
export const chave = (w: string) => w.replace(/\D/g, "").slice(-10);

export function lerEnviados(log: string): Set<string> {
  const out = new Set<string>();
  for (const l of log.split("\n")) {
    const p = l.trim().split(" ");
    if (p[1] === "enviado" && p[2]) out.add(chave(p[2]));
  }
  return out;
}

export function lerMarcas(raw: string): Map<string, Etapa | undefined> {
  const out = new Map<string, Etapa | undefined>();
  for (const l of raw.split("\n")) {
    if (!l.trim()) continue;
    try {
      const m = JSON.parse(l) as { whatsapp: string; etapa: Etapa | null };
      out.set(chave(m.whatsapp), m.etapa && etapas.includes(m.etapa) ? m.etapa : undefined);
    } catch {}
  }
  return out;
}

export function montarFunil(
  inscritos: Pick<InscricaoBambu, "nome" | "whatsapp">[],
  passes: Pick<PasseInscricao, "whatsapp" | "data" | "hora">[],
  enviados: Set<string>,
  marcas: Map<string, Etapa | undefined>,
): LinhaFunil[] {
  const passePor = new Map(passes.map((p) => [chave(p.whatsapp), p]));
  const vistos = new Set<string>();
  const out: LinhaFunil[] = [];
  for (const i of inscritos) {
    const k = chave(i.whatsapp);
    if (!k || vistos.has(k)) continue;
    vistos.add(k);
    const p = passePor.get(k);
    out.push({
      nome: i.nome,
      whatsapp: i.whatsapp,
      enviada: enviados.has(k),
      passe: p ? { data: p.data, hora: p.hora } : undefined,
      etapa: marcas.get(k),
    });
  }
  return out;
}

export function contar(linhas: LinhaFunil[]) {
  return {
    inscritos: linhas.length,
    enviadas: linhas.filter((l) => l.enviada).length,
    agendaram: linhas.filter((l) => l.passe).length,
    vieram: linhas.filter((l) => l.etapa === "veio" || l.etapa === "matriculou").length,
    matricularam: linhas.filter((l) => l.etapa === "matriculou").length,
  };
}

const ler = async (f: string) => {
  try {
    return await readFile(f, "utf8");
  } catch {
    return "";
  }
};

export async function dadosFunil() {
  return { enviados: lerEnviados(await ler(arquivoLog)), marcas: lerMarcas(await ler(arquivoMarcas)) };
}

export async function marcarEtapa(whatsapp: string, etapa: Etapa | null): Promise<void> {
  await mkdir(dir, { recursive: true });
  await appendFile(arquivoMarcas, `${JSON.stringify({ whatsapp, etapa, em: new Date().toISOString() })}\n`, "utf8");
}
