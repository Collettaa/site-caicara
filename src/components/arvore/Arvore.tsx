"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LogoKb } from "@/components/layout/LogoKb";
import type { Movimento } from "@/lib/arvore";
import s from "./arvore.module.css";

const ANDARES = Array.from({ length: 12 }, (_, i) => i + 1);
const reps = (round: number) => (round * (round + 1)) / 2 - 1; // sem contar a corrida do 1

/**
 * A árvore é o treino: 12 andares, um por movimento. Andar fechado está embrulhado e só tem o número
 * (o nome nem chega ao navegador). Andar aberto é botão e mostra o movimento embaixo.
 */
export function Arvore({ abertos, rotulos, children }: { abertos: Movimento[]; rotulos: string[]; children: React.ReactNode }) {
  const [round, setRound] = useState(12);
  const [escolhido, setEscolhido] = useState(abertos.length);
  const painel = useRef<HTMLDivElement>(null);
  const subida = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const atual = abertos[escolhido - 1];

  // Um momento só: ao abrir a página, a árvore acende de cima para baixo.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    subida.current = setInterval(() => {
      n += 1;
      setRound(n);
      if (n >= 12) clearInterval(subida.current);
    }, 130);
    return () => clearInterval(subida.current);
  }, []);

  function abrir(n: number) {
    setEscolhido(n);
    const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    painel.current?.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "start" });
  }

  return (
    <>
      <section className={`${s.noite} no-escuro text-white`}>
        <div className="container grid gap-12 pb-20 pt-10 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16 lg:pb-28 lg:pt-16">
          <div>{children}</div>

          <div>
            <div className={s.arvore}>
              <span className={s.topo}>
                <LogoKb title="Kettlebell da Caiçara no topo da árvore" className="h-16 w-auto text-caicara-yellow sm:h-20" />
                <svg viewBox="365 78 530 265" aria-hidden className={s.gorro}>
                  <path fill="#d3172e" d="M400 290Q450 80 620 88Q790 95 835 215Q770 170 722 290Z" />
                  <rect x="372" y="255" width="370" height="80" rx="40" fill="#fff" />
                  <circle cx="842" cy="222" r="46" fill="#fff" />
                </svg>
              </span>
              <ol className={s.andares}>
                {ANDARES.map((n) => {
                  const mov = abertos[n - 1];
                  const estilo = { "--n": n } as React.CSSProperties;
                  return (
                    <li key={n} style={estilo} className={s.andar} data-aceso={n <= round}>
                      {mov ? (
                        <button type="button" className={s.aberto} aria-pressed={escolhido === n} onClick={() => abrir(n)}>
                          <b>{n}</b>
                          <span>{mov.curto}</span>
                        </button>
                      ) : (
                        <span className={s.fechado} data-papel={n % 3}>
                          <b>{n}</b>
                          <span className={n === abertos.length + 1 ? s.proximo : "sr-only"}>
                            abre {rotulos[n - 1]}
                          </span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
              <span className={s.caixote} aria-hidden>
                24/12
              </span>
            </div>

            <div className="mx-auto mt-8 max-w-md">
              <label htmlFor="round" className="flex items-baseline justify-between gap-4">
                <span className="text-2xl font-extrabold">Round {round}</span>
                <output htmlFor="round" className="text-right text-white/85">
                  {round === 1 ? "100 m de corrida" : `100 m de corrida + ${reps(round)} repetições`}
                </output>
              </label>
              <input
                id="round"
                type="range"
                min={1}
                max={12}
                value={round}
                onChange={(e) => {
                  clearInterval(subida.current);
                  setRound(Number(e.target.value));
                }}
                className={s.barra}
              />
              <p className="text-white/85">
                Arrasta para ver o treino crescer. No round 1 é só o 1. Cada round soma mais um movimento, até o 12.
              </p>
            </div>
          </div>
        </div>
      </section>

      {atual ? (
        <section ref={painel} aria-live="polite" className="scroll-mt-16 overflow-hidden bg-caicara-yellow text-preto">
          <div className="container grid items-end gap-x-12 sm:grid-cols-[0.8fr_1fr]">
            <div className="relative order-2 h-[22rem] sm:order-1 sm:h-[34rem]">
              <span aria-hidden className={s.numerao}>
                {atual.n}
              </span>
              <Image
                key={atual.foto}
                src={`/images/arvore/${atual.foto}.webp`}
                alt={atual.alt}
                fill
                sizes="(max-width: 640px) 100vw, 45vw"
                className="object-contain object-bottom"
              />
            </div>
            <div className="order-1 pb-8 pt-14 sm:order-2 sm:self-center sm:py-20">
              <p className="text-lg font-semibold">
                {escolhido === abertos.length ? "O mais novo da árvore" : `Abriu ${rotulos[atual.n - 1]}`}
              </p>
              <h2 className="titulo-arte mt-2">
                <span className="forte text-[clamp(2.9rem,7vw,5.5rem)]">{atual.nome}</span>
              </h2>
              <p className="mt-5 max-w-[34ch] text-xl leading-snug">{atual.oQueE}</p>
              <p className="mt-5 max-w-[34ch] border-t-2 border-preto pt-4 text-lg leading-snug">
                <strong>Quer mais leve?</strong> {atual.leve}
              </p>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
