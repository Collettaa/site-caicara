import type { Metadata } from "next";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { fotos } from "@/content/fotos";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre a Caiçara Fit: box em São Vicente desde 2015",
  description:
    "A Caiçara abriu em 2015 no Centro de São Vicente. Hoje é box de cross, Hybrid e futevôlei, com mais de 2.000 pessoas que já treinaram aqui.",
  alternates: { canonical: "/sobre" },
};

// Fonte: Context/organization.md (história lida no Instagram em 08/12/2026, confirmada pelo Gabriel).
const historia = [
  { ano: "2015", texto: "Abre em 12 de janeiro como CT Workout, com funcional, calistenia e street workout." },
  { ano: "2017", texto: "Vira box de cross e ganha o nome Caiçara." },
  { ano: "2018", texto: "Primeiro Murph e primeiro Open. Desde então, todo ano." },
  { ano: "2019", texto: "Muda para o espaço novo, inaugurado com uma semana grátis para a cidade." },
  { ano: "2025", texto: "Dez anos de box, comemorados em 13 de janeiro. O nome passa a ser Caiçara Fit." },
  { ano: "2026", texto: "Primeiro aulão de Hyrox em abril. Em setembro, o Hybrid entra na grade." },
];

const crencas = [
  {
    titulo: "Treino que cabe na vida real",
    texto: "Uma aula no horário que encaixa no seu dia. Sem promessa de corpo em 30 dias: o que muda primeiro é a disposição.",
  },
  {
    titulo: "Comunidade antes de performance",
    texto: "Quem treina aqui vira galera. Murph, Aulão Rosa, Yoga Day na praia: o treino continua fora do box.",
  },
  {
    titulo: "Qualquer idade, qualquer começo",
    texto: "Quem começou ontem treina ao lado de quem está aqui há anos. O coach escala o treino para cada um chegar inteiro no fim.",
  },
];

export default function SobrePage() {
  return (
    <>
      <section className="no-escuro grao bg-preto py-20 text-white sm:py-28">
        <div className="container grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <h1 className="max-w-[12ch] font-heading text-[clamp(3rem,8vw,6.5rem)] uppercase leading-[0.9]">
              Desde 2015 no Centro de São Vicente
            </h1>
            <p className="texto mt-6 text-xl leading-relaxed text-white/85">
              Onze anos de box e mais de 2.000 pessoas que já treinaram aqui. O jeito continua o mesmo: treino forte,
              turma junta e o coach perto de você.
            </p>
          </div>
          <Image
            src={fotos.praiaGalera2.src}
            alt="Alunas e alunos da Caiçara reunidos na orla, depois do Hyrox Day"
            width={fotos.praiaGalera2.largura}
            height={fotos.praiaGalera2.altura}
            sizes="(max-width: 1024px) 100vw, 45vw"
            priority
            className="h-auto w-full rotate-1 border-[10px] border-white shadow-[0_18px_0_-8px_rgba(0,0,0,0.5)] motion-reduce:rotate-0"
          />
        </div>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <div className="container">
          <h2 className="font-heading text-[clamp(2.6rem,6vw,4.75rem)] uppercase leading-[0.92]">Como chegamos até aqui</h2>
          <ol className="mt-12 border-t-2 border-preto">
            {historia.map((h) => (
              <li key={h.ano} className="grid gap-2 border-b-2 border-preto py-6 sm:grid-cols-[9rem_1fr] sm:items-baseline sm:gap-10">
                <span className="font-heading text-5xl leading-none">{h.ano}</span>
                <p className="texto text-lg leading-relaxed text-zinc-800">{h.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-concreto py-20 sm:py-28">
        <div className="container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-20">
          <Image
            src={fotos.agachamentoCoach.src}
            alt="Coach observando a técnica de uma aluna no agachamento com barra"
            width={fotos.agachamentoCoach.largura}
            height={fotos.agachamentoCoach.altura}
            sizes="(max-width: 1024px) 90vw, 35vw"
            className="aspect-[4/5] w-full max-w-md object-cover"
          />
          <div>
            <h2 className="font-heading text-[clamp(2.6rem,6vw,4.75rem)] uppercase leading-[0.92]">No que a gente acredita</h2>
            <dl className="mt-10 grid gap-9">
              {crencas.map((c) => (
                <div key={c.titulo} className="border-l-4 border-caicara-yellow pl-5">
                  <dt className="text-2xl font-extrabold">{c.titulo}</dt>
                  <dd className="texto mt-2 text-lg leading-relaxed text-zinc-700">{c.texto}</dd>
                </div>
              ))}
            </dl>
            <a href={siteConfig.trialWhatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-amarelo mt-12">
              <MessageCircle className="h-5 w-5" aria-hidden />
              Marcar minha semana grátis
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
