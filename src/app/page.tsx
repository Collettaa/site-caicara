import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Galeria } from "@/components/home/Galeria";
import { GoogleReviewsSection } from "@/components/home/GoogleReviewsSection";
import { HomeEventsShowcase } from "@/components/home/HomeEventsShowcase";
import { HomeBlogSection } from "@/components/home/HomeBlogSection";
import { QuadroHorarios } from "@/components/home/QuadroHorarios";
import { LogoKb } from "@/components/layout/LogoKb";
import { fotos, galeriaHome, recortes } from "@/content/fotos";
import { siteConfig } from "@/lib/site";

// Textos revisados em 10/12/2026: docs/textos/2026-12-10-textos-site.md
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
    texto: "O coach fica de olho em cada um, a aula inteira.",
  },
];

const passos = [
  {
    titulo: "Chama no WhatsApp",
    texto: "Conta se já treinou antes e qual horário cabe na sua rotina.",
  },
  {
    titulo: "Vem com tênis e garrafa d’água",
    texto: "Barra, halter, caixa e corda ficam por conta do box.",
  },
  {
    titulo: "Treina a semana toda",
    texto: "Cross ou Hybrid, no horário que encaixar. No fim, você decide se fica.",
  },
];

const modalidades = [
  {
    nome: "Cross",
    texto: "Força, fôlego e técnica numa aula em turma, com coach do lado. Treino funcional de verdade, do básico ao avançado.",
    quando: "Seg a sex, 9 horários. Sábado 10h, domingo 9h.",
    gratis: "1ª semana grátis",
  },
  {
    nome: "Hybrid",
    texto: "Treino no estilo Hyrox: corrida, trenó, remo e ski. Para quem vai fazer a prova e para quem quer fôlego de verdade.",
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
    texto: "Aula na areia para aprender ou voltar a jogar.",
    quando: "Terça e quinta, 18h30 e 19h30.",
    gratis: "1ª aula grátis",
  },
];

const faixa = ["1ª semana grátis", "Cross", "Hybrid", "Futevôlei", "São Vicente", "Desde 2015"];

function Faixa({ className = "" }: { className?: string }) {
  return (
    <div className={`faixa py-2.5 text-xl md:text-2xl ${className}`} aria-hidden>
      {Array.from({ length: 4 }, (_, r) =>
        faixa.map((t) => (
          <span key={`${r}-${t}`} className="inline-flex items-center gap-4">
            {t}
            <span>✦</span>
          </span>
        )),
      )}
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* Abertura no estilo RECORTE: foto P&B escura atrás, kettlebell da marca, pessoa em cor com borda de adesivo. */}
      <section className="no-escuro vincos grao-forte relative isolate overflow-hidden bg-preto text-white">
        <Image
          src={fotos.praiaGalera.src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[50%_40%] opacity-30 grayscale"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(17,17,17,0.85)_0%,rgba(17,17,17,0.35)_60%,rgba(17,17,17,0.1)_100%)]" />

        <div className="container relative grid min-h-[calc(100svh-4rem)] items-end gap-6 pb-28 pt-14 md:min-h-[min(calc(100svh-4.5rem),54rem)] lg:grid-cols-[1.15fr_0.85fr] lg:pb-32">
          <div className="relative z-10 lg:pb-10">
            <h1 className="titulo-arte">
              <span className="fina text-2xl text-caicara-yellow sm:text-3xl">Box de cross em São Vicente</span>
              <span className="forte mt-3 text-[clamp(3.1rem,8.5vw,6.4rem)]">Treino forte, rotina leve. Jeito caiçara.</span>
            </h1>
            <p className="caixa caixa-creme torto mt-7 max-w-xl -rotate-1 text-lg leading-relaxed motion-reduce:rotate-0">
              Cross, treino funcional e Hybrid no Centro de São Vicente. O coach adapta cada movimento ao seu ritmo e a{" "}
              <strong>primeira semana é por nossa conta.</strong>
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href={siteConfig.trialWhatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-amarelo">
                <MessageCircle className="h-5 w-5" aria-hidden />
                Marcar minha semana grátis
              </a>
              <Link href="#horarios" className="pincel text-xl text-caicara-yellow underline decoration-2 underline-offset-[6px] hover:text-white">
                ver horários ↓
              </Link>
            </div>
            <p className="mt-6 text-sm text-white/70">
              Desde {siteConfig.foundedYear} em São Vicente. {siteConfig.googleRating} no Google, {siteConfig.googleReviewsCount} avaliações.
              Futevôlei e vôlei de praia: a primeira aula é grátis.
            </p>
          </div>

          <div className="relative mx-auto h-[24rem] w-full max-w-md sm:h-[30rem] lg:absolute lg:bottom-0 lg:right-4 lg:h-[88%] lg:max-w-none lg:w-[42%]">
            <LogoKb className="absolute bottom-[8%] left-1/2 h-[78%] w-auto -translate-x-1/2 text-caicara-yellow" title="" />
            <Image
              src={recortes.forcaPraia.src}
              alt="Aluna da Caiçara fazendo muque na orla de São Vicente"
              width={recortes.forcaPraia.largura}
              height={recortes.forcaPraia.altura}
              priority
              sizes="(max-width: 1024px) 80vw, 40vw"
              className="adesivo absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain object-bottom"
            />
          </div>
        </div>

        <div className="absolute inset-x-[-2%] bottom-6 z-10 md:bottom-8">
          <Faixa className="fita" />
        </div>
      </section>

      {/* Medo de começar (ICP A), no estilo MOLDURA: papel quadriculado, recorte e caixas tortas. */}
      <section className="papel-creme rasgo relative py-20 sm:py-28">
        <div className="container grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
          <div>
            <h2 className="titulo-arte">
              <span className="fina text-[clamp(2.4rem,5.5vw,4rem)]">Nunca treinou?</span>
              <span className="forte text-[clamp(3rem,7vw,5.5rem)]">Ninguém começa pronto.</span>
            </h2>
            <p className="texto mt-6 text-xl leading-relaxed text-zinc-800">
              É treino para iniciante também: todo mundo na turma já teve um primeiro dia. A diferença é que aqui ninguém passa
              por ele sozinho.
            </p>
            <dl className="mt-10 grid gap-5">
              {primeiraAula.map((item, i) => (
                <div
                  key={item.titulo}
                  className={`caixa max-w-xl ${i === 1 ? "caixa-preta rotate-1" : "bg-white -rotate-[0.6deg]"}`}
                >
                  <dt className="text-xl font-extrabold">{item.titulo}</dt>
                  <dd className={`mt-1 leading-relaxed ${i === 1 ? "text-white/80" : "text-zinc-700"}`}>{item.texto}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto h-[30rem] w-full max-w-md sm:h-[36rem]">
            <figure className="polaroide absolute left-0 top-0 w-[58%] -rotate-6">
              <span className="crepe-topo" aria-hidden />
              <Image
                src={fotos.afundoTodasIdades.src}
                alt="Aluno de cabelo branco fazendo afundo com halter ao lado de uma aluna, dentro do box"
                width={fotos.afundoTodasIdades.largura}
                height={fotos.afundoTodasIdades.altura}
                sizes="(max-width: 1024px) 50vw, 22vw"
                className="aspect-[4/5] w-full object-cover"
              />
              <figcaption>cada um no seu peso</figcaption>
            </figure>
            <Image
              src={recortes.wallball.src}
              alt="Aluna agachada segurando a bola de wall ball"
              width={recortes.wallball.largura}
              height={recortes.wallball.altura}
              sizes="(max-width: 1024px) 60vw, 25vw"
              className="adesivo absolute bottom-0 right-0 h-[82%] w-auto"
            />
            <span className="crepe absolute bottom-10 left-2 -rotate-3 text-lg">o coach adapta pra você</span>
          </div>
        </div>
      </section>

      {/* Quem largou a academia (ICP B): papel amarelo, recorte de homem, caixa preta. */}
      <section className="papel-amarelo rasgo relative overflow-hidden py-20 sm:py-24">
        <div className="container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="relative order-2 mx-auto h-[26rem] w-full max-w-sm lg:order-1 lg:h-[32rem]">
            <Image
              src={recortes.afundoHomem.src}
              alt="Aluno fazendo afundo com halter"
              width={recortes.afundoHomem.largura}
              height={recortes.afundoHomem.altura}
              sizes="(max-width: 1024px) 50vw, 20vw"
              className="adesivo absolute bottom-0 left-1/2 h-full w-auto -translate-x-1/2"
            />
            <span className="pincel absolute -right-4 top-2 z-10 rotate-6 text-2xl">é outro jogo ↓</span>
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="titulo-arte">
              <span className="fina text-[clamp(2.4rem,5.5vw,4rem)]">Largou a academia?</span>
              <span className="forte text-[clamp(3rem,7vw,5.5rem)]">Aqui é outro jogo.</span>
            </h2>
            <p className="caixa caixa-preta mt-8 max-w-xl -rotate-1 text-lg leading-relaxed">
              Cansou de treinar sozinho na esteira? Aqui tem <strong className="text-caicara-yellow">turma marcada e coach olhando</strong>. O
              treino vem pronto: é só chegar no horário.
            </p>
            <a
              href={siteConfig.trialWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn mt-8 bg-preto text-white shadow-[4px_4px_0_#fff] hover:bg-zinc-800"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              Testar uma semana grátis
            </a>
          </div>
        </div>
      </section>

      {/* Semana grátis: é um passo a passo de verdade, então leva número. */}
      <section className="no-escuro grao rasgo bg-preto py-20 text-white sm:py-28">
        <div className="container">
          <h2 className="titulo-arte">
            <span className="fina text-[clamp(2rem,4.5vw,3.2rem)] text-caicara-yellow">Aula experimental grátis</span>
            <span className="forte text-[clamp(3rem,7vw,5.5rem)]">Sua primeira semana</span>
          </h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            {passos.map((passo, i) => (
              <li key={passo.titulo} className="border-t-2 border-white/20 pt-6">
                <span className="titulo-arte block text-7xl text-transparent [-webkit-text-stroke:2px_#f8d808]" aria-hidden>
                  <span className="forte">0{i + 1}</span>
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

      <section id="modalidades" className="scroll-mt-24 bg-white py-20 sm:py-28">
        <div className="container">
          <h2 className="titulo-arte">
            <span className="fina text-[clamp(2rem,4.5vw,3.2rem)]">O que tem</span>
            <span className="forte text-[clamp(3rem,7vw,5.5rem)]">no box</span>
          </h2>
          <ul className="mt-12 border-t-2 border-preto">
            {modalidades.map((m) => (
              <li key={m.nome} className="grid gap-3 border-b-2 border-preto py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-baseline md:gap-10">
                <h3 className="titulo-arte text-5xl md:text-6xl">
                  <span className="forte">{m.nome}</span>
                </h3>
                <div>
                  <p className="texto text-lg leading-relaxed text-zinc-800">{m.texto}</p>
                  <p className="mt-2 font-semibold text-zinc-600">{m.quando}</p>
                </div>
                <p className="w-fit -rotate-2 bg-caicara-yellow px-3 py-1 font-extrabold">{m.gratis}</p>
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

      <div className="overflow-hidden bg-preto">
        <Faixa className="-rotate-1 bg-caicara-yellow text-preto" />
      </div>

      <QuadroHorarios />

      {/* Galeria em colagem de polaroides, como no post "Não é academia. É turma." */}
      <section className="papel-creme rasgo relative py-20 sm:py-28">
        <div className="container">
          <div className="max-w-3xl">
            <h2 className="titulo-arte">
              <span className="fina text-[clamp(2rem,4.5vw,3.2rem)]">Não é academia.</span>
              <span className="forte text-[clamp(3rem,7vw,5.5rem)]">É turma.</span>
            </h2>
            <p className="texto mt-5 text-lg leading-relaxed text-zinc-800">
              É assim que a gente treina: no box, na corrida pela orla e no Hyrox Day.
            </p>
          </div>
          <div className="mt-14">
            <Galeria fotos={galeriaHome} />
          </div>
          <p className="mt-10">
            <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="crepe -rotate-2 text-lg hover:bg-caicara-yellow">
              mais fotos no {siteConfig.instagramHandle}
            </a>
          </p>
        </div>
      </section>

      <GoogleReviewsSection fallbackMapsUrl={siteConfig.googleMapsUrl} reviewUrl={siteConfig.googleReviewUrl} />
      <HomeEventsShowcase />
      <HomeBlogSection />

      {/* Fechamento: papel amarelo rasgado e bilhete. */}
      <section className="papel-amarelo rasgo relative py-20 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <h2 className="titulo-arte">
              <span className="fina text-[clamp(2rem,4.5vw,3.2rem)]">Sua primeira semana</span>
              <span className="forte text-[clamp(3rem,7vw,5.5rem)]">começa com uma mensagem.</span>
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
          <div className="bilhete max-w-sm rotate-2">
            <p className="pincel text-3xl leading-tight">te espero no box</p>
            <p className="pincel mt-2 text-right text-lg">— Caiçara Fit</p>
            <address className="mt-5 border-t border-dashed border-zinc-400 pt-4 text-sm not-italic leading-relaxed text-zinc-700">
              {siteConfig.address.streetAddress}, Centro, São Vicente/SP
              <br />
              WhatsApp {siteConfig.phoneDisplay}
              <br />
              <a href={siteConfig.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-preto underline underline-offset-4">
                Abrir no mapa
              </a>
            </address>
          </div>
        </div>
      </section>
    </>
  );
}
