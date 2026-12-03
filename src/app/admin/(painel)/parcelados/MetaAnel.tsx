"use client";

// Anel da dívida total de uma pessoa: uma fatia por parcela, na cor de cada compra.
// Pagar uma parcela acende a fatia seguinte; marcos em ¼, ½, ¾ e quitado.

import { CORES } from "./cores";

export type FatiaItem = { id: string; descricao: string; parcelas: number; pagas: number; cor: string };

const MARCOS = [
  { pct: 25, nome: "Um quarto" },
  { pct: 50, nome: "Metade" },
  { pct: 75, nome: "Três quartos" },
  { pct: 100, nome: "Quitado" },
];

export function MetaAnel({ pessoa, itens, pago, total, recemId }: { pessoa: string; itens: FatiaItem[]; pago: number; total: number; recemId?: string }) {
  const n = itens.reduce((t, i) => t + i.parcelas, 0);
  const pagas = itens.reduce((t, i) => t + Math.min(i.pagas, i.parcelas), 0);
  const pct = total ? Math.min(100, Math.round((pago / total) * 100)) : 0;

  // Fatias em ordem de compra: cada uma sabe a cor e se já foi paga.
  const fatias: { cor: string; paga: boolean; recem: boolean }[] = [];
  for (const i of itens) {
    for (let k = 0; k < i.parcelas; k++) fatias.push({ cor: i.cor, paga: k < i.pagas, recem: i.id === recemId && k === i.pagas - 1 });
  }

  const R = 84;
  const C = 2 * Math.PI * R;
  const passo = n ? C / n : C;
  const vao = n > 1 ? Math.min(4, passo * 0.18) : 0;

  const proximo = MARCOS.find((m) => pct < m.pct);
  // Parcelas que faltam até o próximo marco (por contagem de fatias).
  const alvo = proximo ? Math.ceil((proximo.pct / 100) * n) : n;
  const faltamMarco = Math.max(0, alvo - pagas);
  const festa = Boolean(recemId);

  return (
    <div className="meta-anel relative mt-4 grid grid-cols-1 items-center gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
      <style>{`
        @keyframes meta-acende { 0% { stroke-width: 18; opacity: .2 } 50% { stroke-width: 30 } 100% { stroke-width: 18; opacity: 1 } }
        @keyframes meta-confete { 0% { transform: translate(0,0) rotate(0); opacity: 1 } 100% { transform: translate(var(--x), var(--y)) rotate(540deg); opacity: 0 } }
        @keyframes meta-sobe { from { transform: translateY(8px); opacity: 0 } to { transform: none; opacity: 1 } }
        .meta-recem { animation: meta-acende 1.1s ease-out 2 }
        .meta-confete { animation: meta-confete 1.6s cubic-bezier(.2,.7,.3,1) forwards }
        .meta-sobe { animation: meta-sobe .5s ease-out both }
        @media (prefers-reduced-motion: reduce) { .meta-recem, .meta-confete, .meta-sobe { animation: none } .meta-confete { display: none } }
      `}</style>

      <div className="relative mx-auto h-56 w-56">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" role="img" aria-label={`${pessoa}: ${pagas} de ${n} parcelas pagas, ${pct}% da dívida`}>
          {fatias.map((f, i) => (
            <circle
              key={i}
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={f.paga ? f.cor : "#27272a"}
              strokeWidth={18}
              strokeDasharray={`${Math.max(0.5, passo - vao)} ${C}`}
              strokeDashoffset={-i * passo}
              className={f.recem ? "meta-recem" : undefined}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <p className="font-heading text-5xl font-black leading-none tabular-nums">{pct}%</p>
          <p className="mt-1 text-sm text-zinc-400">
            {pagas} de {n} parcelas
          </p>
        </div>
        {festa ? (
          <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden>
            {Array.from({ length: 26 }, (_, i) => {
              const ang = (i / 26) * Math.PI * 2;
              const dist = 90 + (i % 5) * 18;
              return (
                <span
                  key={i}
                  className="meta-confete absolute block h-2.5 w-1.5 rounded-sm"
                  style={{
                    background: CORES[i % CORES.length],
                    animationDelay: `${(i % 4) * 60}ms`,
                    ["--x" as string]: `${Math.cos(ang) * dist}px`,
                    ["--y" as string]: `${Math.sin(ang) * dist + 40}px`,
                  }}
                />
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="min-w-0">
        {festa ? (
          <p className="meta-sobe mb-3 rounded-2xl bg-caicara-yellow px-4 py-3 font-bold text-black">
            {pct >= 100 ? `Dívida quitada. Fim de jogo, ${pessoa} venceu!` : `Mais uma! Faltam ${faltamMarco} ${faltamMarco === 1 ? "parcela" : "parcelas"} para ${proximo?.nome.toLowerCase()}.`}
          </p>
        ) : proximo ? (
          <p className="mb-3 text-zinc-300">
            Próximo marco: <strong className="text-white">{proximo.nome.toLowerCase()}</strong>, faltam {faltamMarco} {faltamMarco === 1 ? "parcela" : "parcelas"}.
          </p>
        ) : null}

        <ol className="grid grid-cols-4 gap-2" aria-label="Marcos da dívida">
          {MARCOS.map((m) => {
            const ok = pct >= m.pct;
            return (
              <li key={m.pct} className={`rounded-2xl px-2 py-2 text-center ${ok ? "bg-caicara-yellow text-black" : "bg-zinc-900 text-zinc-500 ring-1 ring-zinc-800"}`}>
                <span className="block font-heading text-lg font-black leading-none">{m.pct === 100 ? "✓" : `${m.pct}%`}</span>
                <span className="mt-1 block text-[11px] font-semibold leading-tight">{m.nome}</span>
              </li>
            );
          })}
        </ol>

        <ul className="mt-4 grid grid-cols-1 gap-1.5 text-sm">
          {itens.map((i) => (
            <li key={i.id} className="flex min-w-0 items-center gap-2">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: i.cor }} aria-hidden />
              <span className="min-w-0 flex-1 truncate text-zinc-300">{i.descricao}</span>
              <span className="shrink-0 tabular-nums text-zinc-400">
                {Math.min(i.pagas, i.parcelas)}/{i.parcelas}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
