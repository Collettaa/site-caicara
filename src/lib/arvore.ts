import { armazem } from "@/lib/armazem";
import { agoraSP } from "@/lib/lembretes";
import { enviarWhatsapp } from "@/lib/whatsapp";

// 12 Dias de Natal 2026 (a "árvore"): um treino, uma aula, quinta 24/12 às 10h.
// Movimentos do quadro do Gabriel (12/12/2026). Abrem no site junto com o Instagram.

export const arvore = {
  data: "2026-12-24",
  hora: "10:00",
  dataLabel: "Quinta, 24 de dezembro, às 10h",
  /** Quando cada movimento abre (hora de São Paulo), igual aos stories. 14 e 23/12 abrem dois. */
  aberturas: [
    "2026-12-14 08:00",
    "2026-12-14 16:00",
    "2026-12-15 08:00",
    "2026-12-16 08:00",
    "2026-12-17 08:00",
    "2026-12-18 08:00",
    "2026-12-19 08:00",
    "2026-12-20 08:00",
    "2026-12-21 08:00",
    "2026-12-22 08:00",
    "2026-12-23 08:00",
    "2026-12-23 16:00",
  ],
  /** Limite de vagas. Sem valor = sem limite (o Gabriel ainda não definiu). */
  vagas: undefined as number | undefined,
  whatsappFinal: `https://wa.me/5513920013547?text=${encodeURIComponent("ÁRVORE")}`,
};

export type Movimento = {
  n: number;
  /** Como aparece no andar da árvore. */
  curto: string;
  nome: string;
  oQueE: string;
  leve: string;
  foto: string;
  alt: string;
};

const movimentos: Movimento[] = [
  {
    n: 1,
    curto: "100 m de corrida",
    nome: "100 m de corrida",
    oQueE: "Sai, corre e volta. Todo round passa por ela, então guarda fôlego.",
    leve: "Trote ou caminhada rápida.",
    foto: "m01",
    alt: "Aluna da Caiçara Fit correndo",
  },
  {
    n: 2,
    curto: "Hang squat clean",
    nome: "Hang squat clean",
    oQueE: "A barra sai da altura da coxa e você recebe nos ombros, já agachando.",
    leve: "Barra vazia ou halteres.",
    foto: "m02",
    alt: "Aluna segurando a barra na altura da coxa",
  },
  {
    n: 3,
    curto: "Push jerk",
    nome: "Push jerk",
    oQueE: "Flexiona o joelho, empurra e encaixa a barra em cima da cabeça.",
    leve: "Menos carga ou halteres.",
    foto: "m03",
    alt: "Aluno com a barra em cima da cabeça",
  },
  {
    n: 4,
    curto: "Bar muscle-up ou pull-up",
    nome: "Bar muscle-up ou pull-up",
    oQueE: "Puxa e passa o peito por cima da barra. Ou puxa até o queixo passar.",
    leve: "Elástico ou remada na barra baixa.",
    foto: "m04",
    alt: "Aluna apoiada em cima da barra fixa",
  },
  {
    n: 5,
    curto: "Burpee box jump over",
    nome: "Burpee box jump over",
    oQueE: "Um burpee e um salto por cima da caixa. Do outro lado, de novo.",
    leve: "Caixa baixa, passando um pé de cada vez.",
    foto: "m05",
    alt: "Aluno saltando sobre a caixa",
  },
  {
    n: 6,
    curto: "Wall ball",
    nome: "Wall ball",
    oQueE: "Agacha com a bola e, na subida, arremessa no alvo.",
    leve: "Bola mais leve e alvo mais baixo.",
    foto: "m06",
    alt: "Aluna agachada com a bola de wall ball",
  },
  {
    n: 7,
    curto: "Kettlebell swing",
    nome: "Kettlebell swing",
    oQueE: "Quem joga o kettlebell é o quadril. O braço só acompanha.",
    leve: "Kettlebell leve, até a altura dos olhos.",
    foto: "m07",
    alt: "Aluna com o kettlebell no alto",
  },
  {
    n: 8,
    curto: "Dumbbell snatch",
    nome: "Dumbbell snatch",
    oQueE: "O halter sai do chão e termina em cima da cabeça, num movimento só.",
    leve: "Halter leve, começando da altura do joelho.",
    foto: "m08",
    alt: "Aluno com um halter em cima da cabeça",
  },
  {
    n: 9,
    curto: "Toes to bar",
    nome: "Toes to bar",
    oQueE: "Pendurado na barra, leva os dois pés até ela.",
    leve: "Joelhos na altura do quadril.",
    foto: "m09",
    alt: "Aluna pendurada, balançando na barra",
  },
  {
    n: 10,
    curto: "Handstand push-up",
    nome: "Handstand push-up",
    oQueE: "Flexão de cabeça para baixo, com os pés na parede.",
    leve: "Flexão no chão ou com as mãos na caixa.",
    foto: "m10",
    alt: "Abelha da Caiçara, de gorro, de cabeça para baixo",
  },
  {
    n: 11,
    curto: "Front squat",
    nome: "Front squat",
    oQueE: "Agachamento com a barra na frente, apoiada nos ombros.",
    leve: "Barra vazia ou um kettlebell no peito.",
    foto: "m11",
    alt: "Aluna agachada com a barra nos ombros",
  },
  {
    n: 12,
    curto: "Devil press",
    nome: "Devil press",
    oQueE: "Um burpee em cima dos halteres que só acaba com os dois em cima da cabeça.",
    leve: "Halteres leves ou um halter só.",
    foto: "m12",
    alt: "Aluna pegando o halter no chão",
  },
];

const dia = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 86_400_000;

/** "2026-12-20 09:00" em São Paulo. ARVORE_AGORA (mesmo formato) só vale fora de produção, para conferir os próximos dias. */
export function agoraArvore(agora?: Date): string {
  if (!agora && process.env.NODE_ENV !== "production" && process.env.ARVORE_AGORA) return process.env.ARVORE_AGORA;
  return agoraSP(agora);
}

export const quantosAbertos = (agora: string) => arvore.aberturas.filter((a) => a <= agora).length;

/** Texto de cada andar: "8h de hoje", "amanhã, 8h", "19/12". */
export const rotulosAbertura = (agora: string) =>
  arvore.aberturas.map((a) => {
    const falta = dia(a) - dia(agora);
    const hora = `${+a.slice(11, 13)}h`;
    return falta === 0 ? `hoje, ${hora}` : falta === 1 ? `amanhã, ${hora}` : `dia ${a.slice(8, 10)}/${a.slice(5, 7)}`;
  });
export const diasQueFaltam = (hoje: string) => Math.max(0, dia(arvore.data) - dia(hoje));

/** Só os movimentos que já abriram. Os próximos nunca saem do servidor. */
export const movimentosAbertos = (agora: string) => movimentos.slice(0, quantosAbertos(agora));

/** Aceita inscrição até a hora do treino. */
export function inscricoesAbertas(agora: string): boolean {
  return agora < `${arvore.data} ${arvore.hora}`;
}

// ---------- Inscrições ----------

export const vinculoOptions = { aluno: "Aluno Caiçara", totalpass: "TotalPass", fora: "De fora" } as const;
export type Vinculo = keyof typeof vinculoOptions;

export const nivelOptions = { completo: "Completo", adaptado: "Adaptado", primeira: "Nunca treinei" } as const;
export type Nivel = keyof typeof nivelOptions;

export type Inscricao = {
  nome: string;
  whatsapp: string;
  vinculo: Vinculo;
  nivel: Nivel;
  criadoEm: string;
  presente?: boolean;
};

const banco = armazem<{ inscritos: Inscricao[] }>("arvore-2026.json", () => ({ inscritos: [] }));

export const listar = async () => (await banco.ler()).inscritos;

export const temVaga = (lista: Inscricao[], whatsapp: string, vagas = arvore.vagas) =>
  vagas === undefined || lista.some((i) => i.whatsapp === whatsapp) || lista.length < vagas;

/** Mesmo WhatsApp de novo atualiza a inscrição. `null` = lotado. */
export function inscrever(nova: Omit<Inscricao, "criadoEm" | "presente">, semLimite = false) {
  return banco.alterar((d): { total: number; repetida: boolean } | null => {
    if (!semLimite && !temVaga(d.inscritos, nova.whatsapp)) return null;
    const antes = d.inscritos.find((i) => i.whatsapp === nova.whatsapp);
    if (antes) Object.assign(antes, nova);
    else d.inscritos.push({ ...nova, criadoEm: new Date().toISOString() });
    return { total: d.inscritos.length, repetida: Boolean(antes) };
  });
}

export const marcarPresente = (whatsapp: string, presente: boolean) =>
  banco.alterar((d) => {
    const i = d.inscritos.find((x) => x.whatsapp === whatsapp);
    if (i) i.presente = presente;
  });

export const remover = (whatsapp: string) =>
  banco.alterar((d) => {
    d.inscritos = d.inscritos.filter((x) => x.whatsapp !== whatsapp);
  });

/** Confere os campos do formulário (site e balcão). Devolve o erro em texto ou os dados limpos. */
export function validar(
  body: Record<string, unknown>,
  normalizar: (v: string) => string | null,
): { erro: string } | { dados: Omit<Inscricao, "criadoEm" | "presente"> } {
  const nome = typeof body.nome === "string" ? body.nome.trim().replace(/\s+/g, " ").slice(0, 80) : "";
  const whatsapp = typeof body.whatsapp === "string" ? normalizar(body.whatsapp) : null;
  const { vinculo, nivel } = body;
  if (nome.length < 2) return { erro: "Escreve seu nome." };
  if (!whatsapp) return { erro: "Confere o WhatsApp com DDD." };
  if (typeof vinculo !== "string" || !Object.hasOwn(vinculoOptions, vinculo))
    return { erro: "Diz se você é aluno, TotalPass ou de fora." };
  if (typeof nivel !== "string" || !Object.hasOwn(nivelOptions, nivel)) return { erro: "Escolhe como você vai fazer." };
  return { dados: { nome, whatsapp, vinculo: vinculo as Vinculo, nivel: nivel as Nivel } };
}

/** Aviso só para o Gabriel (ntfy). Nada é enviado para quem se inscreveu. */
export async function avisar(i: Omit<Inscricao, "criadoEm" | "presente">, total: number) {
  const { AVISO_WHATSAPP } = process.env;
  if (!AVISO_WHATSAPP) return;
  await enviarWhatsapp(
    AVISO_WHATSAPP,
    [`🎄 Nova inscrição na árvore`, i.nome, `${vinculoOptions[i.vinculo]} · ${nivelOptions[i.nivel]}`, `wa.me/${i.whatsapp}`, `Total: ${total}`].join("\n"),
  );
}
