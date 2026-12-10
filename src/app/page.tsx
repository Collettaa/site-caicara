import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Galeria } from "@/components/home/Galeria";
import { GoogleReviewsSection } from "@/components/home/GoogleReviewsSection";
import { HomeEventsShowcase } from "@/components/home/HomeEventsShowcase";
import { HomeBlogSection } from "@/components/home/HomeBlogSection";
import { QuadroHorarios } from "@/components/home/QuadroHorarios";
import { LogoKb } from "@/components/layout/LogoKb";
import { fotos, galeriaHome } from "@/content/fotos";
import { siteConfig } from "@/lib/site";

const primeiraAula = [
  {
    titulo: "O treino é o mesmo. A carga é a sua.",
    texto: "O coach ajusta peso, amplitude e repetições. Você faz a versão que dá hoje e sobe quando estiver pronto.",
  },
  {
    titulo: "Turma menor às 7h e às 9h.",
    texto: "Menos gente, mais atenção. São os melhores horários para as primeiras aulas.",
  },
  {
    titulo: "Ninguém fica pra trás.",
    texto: "O coach acompanha cada um até o fim do treino, do aquecimento ao alongamento.",
  },
];

const passos = [
  {
    titulo: "Chama no WhatsApp",
    texto: "Conta se já treinou antes e qual horário cabe na sua rotina. A resposta vem por lá mesmo.",
  },
  {
    titulo: "Vem com tênis e garrafa d’água",
    texto: "Barra, halter, caixa e corda ficam por conta do box.",
  },
  {
    titulo: "Treina a semana toda",
    texto: "Cross ou Hybrid, no horário que encaixar. No fim da semana você decide se fica, sem pressão.",
  },
];

const modalidades = [
  {
    nome: "Cross",
    texto: "Força, fôlego e técnica numa aula com turma e coach. Para quem nunca treinou e para quem cansou de treinar sozinho na esteira.",
    quando: "Seg a sex, 9 horários. Sábado 10h, domingo 9h.",
    gratis: "1ª semana grátis",
  },
  {
    nome: "Hybrid",
    texto: "Treino no estilo Hyrox: corrida, trenó, remo, ski e wall ball. Prepara para a prova ou só para ganhar fôlego de verdade.",
    quando: "Toda quarta, nos horários do cross.",
    gratis: "1ª semana grátis",
  },
  {
    nome: "Futevôlei",
    texto: "Na areia, com professor. Fundamento, jogo e a galera da praia.",
    quando: "Seg a qui, de manhã e no fim da tarde. Sexta é dia de jogo.",
    gratis: "1ª aula grátis",
  },
  {
    nome: "Vôlei de praia",
    texto: "Aula na areia para quem quer aprender ou voltar a jogar.",
    quando: "Terça e quinta, 18h30 e 19h30.",
    gratis: "1ª aula grátis",
  },
];

export default function Home() {
  return (
    <>
      {/* Abertura: a galera de verdade na orla, o slogan e um botão só. */}
      <section className="no-escuro relative isolate overflow-hidden bg-preto text-white">
        <Image
          src={fotos.praiaGalera.src}
          alt="Galera da Caiçara Fit reunida na orla de São Vicente depois do treino"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[50%_40%]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(17,17,17,0.7)_0%,rgba(17,17,17,0)_70%),linear-gradient(180deg,rgba(17,17,17,0.2)_0%,rgba(17,17,17,0.45)_40%,rgba(17,17,17,0.94)_80%)]" />

        <div className="container flex min-h-[calc(100svh-4rem)] flex-col justify-end pb-24 pt-32 md:min-h-[min(calc(100svh-4.5rem),56rem)] md:pb-28">
          <h1 className="max-w-[14ch] font-heading text-[clamp(3.4rem,11vw,8.5rem)] uppercase leading-[0.88] tracking-[-0.01em]">
            Treino forte, rotina leve. Jeito caiçara.
          </h1>
          <p className="texto mt-6 text-lg leading-relaxed text-white/90 sm:text-xl">
            Cross, Hybrid e futevôlei no Centro de São Vicente. O coach adapta cada movimento ao seu ritmo e a primeira
            semana é por nossa conta.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href={siteConfig.trialWhatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-amarelo">
              <MessageCircle className="h-5 w-5" aria-hidden />
              Marcar minha semana grátis
            </a>
            <Link href="#horarios" className="font-bold underline decoration-caicara-yellow decoration-2 underline-offset-[6px] hover:text-caicara-yellow">
              Ver horários
            </Link>
          </div>
          <p className="mt-8 text-sm text-white/70">
            Desde {siteConfig.foundedYear} em São Vicente. Nota {siteConfig.googleRating} no Google.
          </p>
        </div>

        <div className="absolute inset-x-[-2%] bottom-6 md:bottom-8" aria-hidden>
          <div className="fita flex items-center gap-6 overflow-hidden whitespace-nowrap py-2.5 font-heading text-xl uppercase tracking-wide md:text-2xl">
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i} className="inline-flex items-center gap-6">
                1ª semana grátis no cross e no Hybrid
                <LogoKb className="h-5 w-auto" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Medo de começar: a dor nº 1 de quem chega. */}
      <section className="bg-white py-20 sm:py-28">
        <div className="container grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
          <figure className="relative mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
            <Image
              src={fotos.afundoTodasIdades.src}
              alt="Aluno de cabelo branco fazendo afundo com halter ao lado de uma aluna, dentro do box"
              width={fotos.afundoTodasIdades.largura}
              height={fotos.afundoTodasIdades.altura}
              sizes="(max-width: 1024px) 90vw, 45vw"
              className="aspect-[4/5] w-full object-cover object-[50%_60%]"
            />
            <figcaption className="mt-3 text-sm text-zinc-600">Open 26.2 no box. Cada um no seu peso, todo mundo no mesmo treino.</figcaption>
          </figure>

          <div>
            <h2 className="font-heading text-[clamp(2.6rem,6vw,4.75rem)] uppercase leading-[0.92]">
              Nunca treinou? Começa por aqui.
            </h2>
            <p className="texto mt-6 text-xl leading-relaxed text-zinc-700">
              Todo mundo na turma já teve um primeiro dia. A diferença é que aqui ninguém passa por ele sozinho.
            </p>
            <dl className="mt-10 grid gap-8">
              {primeiraAula.map((item) => (
                <div key={item.titulo} className="border-l-4 border-caicara-yellow pl-5">
                  <dt className="text-xl font-extrabold">{item.titulo}</dt>
                  <dd className="texto mt-1.5 leading-relaxed text-zinc-700">{item.texto}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Semana grátis: é um passo a passo de verdade, então leva número. */}
      <section className="no-escuro grao bg-preto py-20 text-white sm:py-28">
        <div className="container">
          <h2 className="max-w-[18ch] font-heading text-[clamp(2.6rem,6vw,4.75rem)] uppercase leading-[0.92]">
            Como funciona a semana grátis
          </h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            {passos.map((passo, i) => (
              <li key={passo.titulo} className="border-t-2 border-white/20 pt-6">
                <span className="font-heading text-6xl leading-none text-caicara-yellow" aria-hidden>
                  {i + 1}
                </span>
                <h3 className="mt-4 text-2xl font-extrabold">{passo.titulo}</h3>
                <p className="mt-2 leading-relaxed text-white/75">{passo.texto}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href={siteConfig.trialWhatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-amarelo">
              <MessageCircle className="h-5 w-5" aria-hidden />
              Chamar no WhatsApp
            </a>
            <p className="text-white/70">Futevôlei e vôlei de praia: a primeira aula é grátis.</p>
          </div>
        </div>
      </section>

      {/* Modalidades em lista: nome grande, o que é, quando tem. */}
      <section id="modalidades" className="scroll-mt-24 bg-white py-20 sm:py-28">
        <div className="container">
          <h2 className="font-heading text-[clamp(2.6rem,6vw,4.75rem)] uppercase leading-[0.92]">O que tem no box</h2>
          <ul className="mt-12 border-t-2 border-preto">
            {modalidades.map((m) => (
              <li key={m.nome} className="grid gap-3 border-b-2 border-preto py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-baseline md:gap-10">
                <h3 className="font-heading text-5xl uppercase leading-none md:text-6xl">{m.nome}</h3>
                <div>
                  <p className="texto text-lg leading-relaxed text-zinc-800">{m.texto}</p>
                  <p className="mt-2 font-semibold text-zinc-600">{m.quando}</p>
                </div>
                <p className="w-fit bg-caicara-yellow px-3 py-1 font-extrabold">{m.gratis}</p>
              </li>
            ))}
          </ul>
          <p className="texto mt-8 text-zinc-700">
            Plano e valores a gente passa no WhatsApp, junto com o horário que fica melhor pra você.{" "}
            <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-caicara-yellow decoration-[3px] underline-offset-4 hover:bg-caicara-yellow">
              Perguntar sobre planos
            </a>
          </p>
        </div>
      </section>

      <QuadroHorarios />

      <section className="bg-white py-20 sm:py-28">
        <div className="container">
          <div className="max-w-3xl">
            <h2 className="font-heading text-[clamp(2.6rem,6vw,4.75rem)] uppercase leading-[0.92]">Uma semana normal por aqui</h2>
            <p className="texto mt-5 text-lg leading-relaxed text-zinc-700">
              Fotos de treino de verdade: o Open dentro do box, a corrida pela orla e o Hyrox Day na praia.
            </p>
          </div>
          <div className="mt-12">
            <Galeria fotos={galeriaHome} />
          </div>
          <p className="mt-8">
            <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-caicara-yellow decoration-[3px] underline-offset-4 hover:bg-caicara-yellow">
              Mais fotos no Instagram {siteConfig.instagramHandle}
            </a>
          </p>
        </div>
      </section>

      <GoogleReviewsSection fallbackMapsUrl={siteConfig.googleMapsUrl} reviewUrl={siteConfig.googleReviewUrl} />
      <HomeEventsShowcase />
      <HomeBlogSection />

      {/* Fechamento: amarelo cheio, uma frase, um botão. */}
      <section className="bg-caicara-yellow py-20 sm:py-24">
        <div className="container grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <h2 className="max-w-[16ch] font-heading text-[clamp(2.8rem,7vw,5.5rem)] uppercase leading-[0.9]">
              Sua primeira semana começa com uma mensagem.
            </h2>
            <a
              href={siteConfig.trialWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn mt-9 bg-preto text-white shadow-[4px_4px_0_#fff] hover:bg-zinc-800"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              Chamar no WhatsApp
            </a>
          </div>
          <address className="not-italic leading-relaxed">
            <strong className="block font-extrabold">Caiçara Fit</strong>
            {siteConfig.address.streetAddress}, Centro, São Vicente/SP
            <br />
            WhatsApp {siteConfig.phoneDisplay}
            <br />
            <a href={siteConfig.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">
              Abrir no mapa
            </a>
          </address>
        </div>
      </section>
    </>
  );
}
