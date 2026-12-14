import Image from "next/image";
import type { Movimento } from "@/lib/arvore";
import s from "./arvore.module.css";

/** A história da árvore: 12 presentes, um para cada movimento. O que já abriu sai da caixa. */
export function Presentes({ abertos, rotulos }: { abertos: Movimento[]; rotulos: string[] }) {
  return (
    <section className={`${s.historia} no-escuro py-20 text-white sm:py-28`}>
      <div className="container grid gap-14 lg:grid-cols-[0.85fr_1fr] lg:items-center lg:gap-20">
        <div>
          <h2 className="titulo-arte">
            <span className="forte text-[clamp(3.2rem,8vw,5.6rem)] !leading-[0.86]">Tem um presente em cada andar</span>
          </h2>
          <div className="mt-8 grid max-w-[42ch] gap-5 text-xl leading-relaxed">
            <p>
              Sabe aquela mania de balançar o presente pra tentar adivinhar o que tem dentro? A nossa árvore é assim. São 12
              andares, e todos começaram embrulhados.
            </p>
            <p>
              Todo dia, às 8h, a gente desembrulha um. Sai um movimento lá de dentro, e o box inteiro já começa a chutar qual vem
              depois.
            </p>
            <p>
              Na manhã do dia 24, não sobra papel nenhum. A galera se junta, começa pelo primeiro e vai somando um a um, até a
              árvore inteira acender. Aí sim é Natal.
            </p>
          </div>
        </div>

        <ol className={s.presentes}>
          {rotulos.map((quando, i) => {
            const n = i + 1;
            const mov = abertos[i];
            return (
              <li key={n}>
                <div className={mov ? s.caixaAberta : s.caixa} data-papel={n % 3}>
                  {mov ? (
                    <Image src={`/images/arvore/${mov.foto}.webp`} alt="" fill sizes="(max-width: 640px) 30vw, 11rem" className={s.surpresa} />
                  ) : (
                    <svg viewBox="0 0 100 46" aria-hidden className={s.laco}>
                      <path d="M50 38C30 4 4 2 6 20s26 20 44 18ZM50 38C70 4 96 2 94 20s-26 20-44 18Z" />
                      <circle cx="50" cy="36" r="8" />
                    </svg>
                  )}
                  <b>{n}</b>
                </div>
                <p className={mov ? "font-bold text-caicara-yellow" : "text-white/85"}>{mov ? mov.curto : `Abre ${quando}`}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
