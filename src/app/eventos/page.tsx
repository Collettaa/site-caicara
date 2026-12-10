import type { Metadata } from "next";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { events } from "@/content/events";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Eventos na praia e no box",
  description:
    "Aulão Rosa, Yoga Day na praia do Itararé, Hyrox Day na orla e aulão de corrida: os eventos da Caiçara Fit em São Vicente, abertos para quem ainda não é aluno.",
  alternates: { canonical: "/eventos" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/eventos",
    title: "Eventos da Caiçara Fit em São Vicente",
    description: "Treino na praia, na orla e no box, aberto para quem ainda não é aluno.",
    siteName: siteConfig.name,
    images: [{ url: events[0].heroImage, alt: events[0].title }],
  },
};

export default function EventosPage() {
  return (
    <>
      <section className="no-escuro grao bg-preto py-20 text-white sm:py-24">
        <div className="container">
          <h1 className="max-w-[15ch] font-heading text-[clamp(3rem,8vw,6.5rem)] uppercase leading-[0.9]">
            Treino que sai do box
          </h1>
          <p className="texto mt-6 text-xl leading-relaxed text-white/85">
            Algumas vezes por ano a aula vai pra praia, pra orla ou vira um aulão temático. Aluno traz amigo, quem nunca
            treinou aparece pra conhecer. Aqui está o que já rolou.
          </p>
          <nav aria-label="Eventos desta página" className="mt-9 flex flex-wrap gap-x-6 gap-y-2">
            {events.map((ev) => (
              <a key={ev.slug} href={`#${ev.slug}`} className="font-bold underline decoration-caicara-yellow decoration-2 underline-offset-[6px] hover:text-caicara-yellow">
                {ev.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {events.map((event, index) => (
        <section
          key={event.slug}
          id={event.slug}
          aria-labelledby={`${event.slug}-titulo`}
          className={`scroll-mt-20 py-16 sm:py-24 ${index % 2 === 0 ? "bg-white" : "bg-concreto"}`}
        >
          <div className="container grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div className={index % 2 === 1 ? "lg:order-2" : undefined}>
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-200">
                <Image
                  src={event.heroImage}
                  alt={`${event.title}: ${event.location}`}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {event.gallery.map((foto, i) => (
                  <li key={foto} className="relative aspect-square overflow-hidden bg-zinc-200">
                    <Image src={foto} alt={`${event.title}, foto ${i + 1}`} fill sizes="(max-width: 640px) 50vw, 14vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:pt-4">
              <p className="font-bold">
                {event.dateLabel}
                <span className="block font-normal text-zinc-600">{event.location}</span>
              </p>
              <h2 id={`${event.slug}-titulo`} className="mt-4 font-heading text-[clamp(2.6rem,5vw,4.25rem)] uppercase leading-[0.92]">
                {event.title}
              </h2>
              <p className="texto mt-5 text-lg leading-relaxed text-zinc-800">{event.summary}</p>
              <ul className="mt-6 grid gap-3">
                {event.highlights.map((h) => (
                  <li key={h} className="border-l-4 border-caicara-yellow pl-4 leading-relaxed text-zinc-700">
                    {h}
                  </li>
                ))}
              </ul>
              <a href={event.ctaHref} target="_blank" rel="noopener noreferrer" className="mt-7 inline-block font-bold underline underline-offset-4 hover:text-zinc-600">
                Fotos e vídeos no Instagram
              </a>
            </div>
          </div>
        </section>
      ))}

      <section className="bg-caicara-yellow py-16 sm:py-20">
        <div className="container grid gap-8 md:grid-cols-[1.4fr_auto] md:items-end">
          <div>
            <h2 className="max-w-[18ch] font-heading text-[clamp(2.6rem,6vw,4.75rem)] uppercase leading-[0.92]">
              Quer saber do próximo?
            </h2>
            <p className="texto mt-4 text-lg">Os eventos são avisados primeiro no Instagram e no WhatsApp do box.</p>
          </div>
          <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn w-fit bg-preto text-white shadow-[4px_4px_0_#fff] hover:bg-zinc-800">
            <MessageCircle className="h-5 w-5" aria-hidden />
            Me avisa do próximo
          </a>
        </div>
      </section>
    </>
  );
}
