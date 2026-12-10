import { grade, siteConfig } from "@/lib/site";

/** A grade escrita no quadro branco do box. Dados em `grade` (src/lib/site.ts). */
export function QuadroHorarios() {
  return (
    <section id="horarios" className="no-escuro scroll-mt-20 bg-mural py-20 text-white sm:py-28">
      <div className="container">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h2 className="titulo-arte">
              <span className="fina text-[clamp(2rem,4.5vw,3.2rem)] text-caicara-yellow">Escolhe o seu</span>
              <span className="forte text-[clamp(3rem,7vw,5.5rem)]">horário</span>
            </h2>
            <p className="texto mt-4 text-lg leading-relaxed text-white/85">
              É a grade que está no quadro do box. Escolhe o horário e avisa no WhatsApp qual dia você vem.
            </p>
          </div>
          <a href={siteConfig.trialWhatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-amarelo w-fit">
            Escolher meu horário
          </a>
        </div>

        <div className="quadro mt-12 -rotate-[0.6deg] p-6 text-[#1b1b1b] sm:p-10 motion-reduce:rotate-0">
          <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
            <div>
              <h3 className="pincel text-3xl text-[#1b1b1b] sm:text-4xl">Cross</h3>
              <p className="mt-1 font-semibold text-zinc-600">Segunda a sexta (quarta é dia de Hybrid, mesmos horários)</p>
              <ul className="pincel mt-5 grid grid-cols-3 gap-x-4 gap-y-3 text-2xl sm:grid-cols-5 sm:text-3xl" aria-label="Horários de segunda a sexta">
                {grade.semana.map((h) => {
                  const menor = grade.turmasMenores.includes(h);
                  return (
                    <li key={h} className={menor ? "w-fit bg-caicara-yellow/80 px-1.5 -rotate-2" : undefined}>
                      {h}
                    </li>
                  );
                })}
              </ul>
              <p className="pincel mt-6 text-xl text-[#c0392b] sm:text-2xl">
                {grade.turmasMenores.join(" e ")} = turma menor. Boa pra começar!
              </p>
              <div className="mt-8 grid grid-cols-2 gap-6 border-t-2 border-dashed border-zinc-400 pt-6">
                <div>
                  <h4 className="font-semibold text-zinc-600">Sábado</h4>
                  <p className="pincel text-3xl">{grade.sabado}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-zinc-600">Domingo</h4>
                  <p className="pincel text-3xl">{grade.domingo}</p>
                </div>
              </div>
            </div>

            <div className="grid content-start gap-8 border-t-2 border-dashed border-zinc-400 pt-8 lg:border-l-2 lg:border-t-0 lg:pl-12 lg:pt-0">
              <div>
                <h3 className="pincel text-3xl sm:text-4xl">Futevôlei</h3>
                <p className="mt-1 font-semibold text-zinc-600">Na areia, {grade.futevolei.dias}. Sexta é jogo.</p>
                <p className="pincel mt-3 text-2xl leading-snug">{grade.futevolei.horarios.join("  ")}</p>
              </div>
              <div>
                <h3 className="pincel text-3xl sm:text-4xl">Vôlei de praia</h3>
                <p className="mt-1 font-semibold text-zinc-600">{grade.volei.dias[0].toUpperCase() + grade.volei.dias.slice(1)}</p>
                <p className="pincel mt-3 text-2xl">{grade.volei.horarios.join("  ")}</p>
              </div>
              <p className="text-sm text-zinc-600">Feriado costuma ter aula só às 10h. Confirma no WhatsApp antes de vir.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
