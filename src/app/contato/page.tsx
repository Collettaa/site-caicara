import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { grade, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contato e endereço",
  description:
    "Caiçara Fit na Av. Embaixador Pedro de Toledo, 593, Centro de São Vicente. WhatsApp (13) 92001-3547. Aulas de segunda a sexta, e sábado e domingo às 8h.",
  alternates: { canonical: "/contato" },
};

const mapaEmbed =
  "https://maps.google.com/maps?q=Cai%C3%A7ara%20Fit%2C%20Av.%20Embaixador%20Pedro%20de%20Toledo%2C%20593%2C%20S%C3%A3o%20Vicente&z=16&output=embed";

export default function ContatoPage() {
  const { address } = siteConfig;

  return (
    <>
      <section className="no-escuro grao bg-preto py-20 text-white sm:py-24">
        <div className="container">
          <h1 className="max-w-[14ch] font-heading text-[clamp(3rem,8vw,6.5rem)] uppercase leading-[0.9]">Chama a gente no WhatsApp</h1>
          <p className="texto mt-6 text-xl leading-relaxed text-white/85">
            É por lá que a gente marca a semana grátis, passa os planos e tira dúvida de horário.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href={siteConfig.trialWhatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-amarelo">
              <MessageCircle className="h-5 w-5" aria-hidden />
              {siteConfig.phoneDisplay}
            </a>
            <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-caicara-yellow decoration-2 underline-offset-[6px] hover:text-caicara-yellow">
              Instagram {siteConfig.instagramHandle}
            </a>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grid content-start gap-10">
            <div>
              <h2 className="font-heading text-4xl uppercase leading-none">Endereço</h2>
              <address className="mt-4 text-lg not-italic leading-relaxed">
                {address.streetAddress}, Centro
                <br />
                {address.locality}/{address.region}, CEP {address.postalCode}
              </address>
              <a href={siteConfig.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-contorno mt-5">
                Abrir rota no Google Maps
              </a>
            </div>

            <div>
              <h2 className="font-heading text-4xl uppercase leading-none">Horário das aulas</h2>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-lg">
                <dt className="font-bold">Seg a sex</dt>
                <dd>
                  {grade.semana[0]} às {grade.semana[grade.semana.length - 1]} (última turma)
                </dd>
                <dt className="font-bold">Sábado</dt>
                <dd>{grade.sabado}</dd>
                <dt className="font-bold">Domingo</dt>
                <dd>{grade.domingo}</dd>
              </dl>
              <p className="mt-3 text-zinc-600">
                Todos os horários, de futevôlei e vôlei de praia também, estão no{" "}
                <Link href="/#horarios" className="font-bold text-preto underline underline-offset-4">
                  quadro da página inicial
                </Link>
                .
              </p>
            </div>
          </div>

          <iframe
            title="Mapa da Caiçara Fit em São Vicente"
            src={mapaEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[22rem] w-full border-2 border-preto lg:h-full lg:min-h-[28rem]"
          />
        </div>
      </section>
    </>
  );
}
