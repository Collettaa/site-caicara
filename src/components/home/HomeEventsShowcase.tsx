import Image from "next/image";
import Link from "next/link";
import { events } from "@/content/events";

/** Eventos já feitos: mostram que o treino sai do box e que quem não é aluno pode vir junto. */
export function HomeEventsShowcase() {
  const [destaque, ...outros] = events;

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="container">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h2 className="titulo-arte">
              <span className="fina text-[clamp(2rem,4.5vw,3.2rem)]">O treino também</span>
              <span className="forte text-[clamp(3rem,7vw,5.5rem)]">sai pra rua</span>
            </h2>
            <p className="texto mt-4 text-lg leading-relaxed text-zinc-700">
              Aulão na praia, Corrida 5KM, Hyrox Day e WOD de Natal. Aluno traz amigo e todo mundo treina junto.
            </p>
          </div>
          <Link href="/eventos" className="btn btn-contorno w-fit">
            Ver todos os eventos
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Link href={`/eventos#${destaque.slug}`} className="group relative block min-h-[22rem] overflow-hidden bg-preto text-white sm:min-h-[30rem]">
            <Image
              src={destaque.heroImage}
              alt={destaque.title}
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover opacity-85 transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="font-semibold text-caicara-yellow">{destaque.dateLabel}</p>
              <h3 className="mt-1 font-heading text-4xl uppercase leading-none sm:text-5xl">{destaque.title}</h3>
              <p className="mt-3 max-w-md text-white/85">{destaque.location}</p>
            </div>
          </Link>

          <ul className="grid content-start border-t-2 border-preto">
            {outros.map((ev) => (
              <li key={ev.slug} className="border-b-2 border-preto">
                <Link href={`/eventos#${ev.slug}`} className="group grid grid-cols-[5.5rem_1fr] items-center gap-4 py-4">
                  <span className="relative block aspect-square overflow-hidden bg-concreto">
                    <Image src={ev.heroImage} alt="" fill sizes="88px" className="object-cover" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-zinc-600">{ev.dateLabel}</span>
                    <span className="block text-xl font-extrabold leading-tight group-hover:underline">{ev.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
