import type { Metadata } from "next";
import { exigirAdmin } from "@/lib/admin-auth";
import { type Aluno, lerAssinaturas, situacao } from "@/lib/assinaturas";
import { hojeSP } from "@/lib/caixa";
import { brl, dataCurta } from "../ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Assinaturas" };

const COR = {
  verde: "bg-green-100 text-green-800",
  amarelo: "bg-caicara-yellow text-black",
  vermelho: "bg-red-100 text-red-700",
  cinza: "bg-zinc-200 text-zinc-700",
};

export default async function AssinaturasPage() {
  await exigirAdmin();
  const hoje = hojeSP();
  const { alunos, atualizado } = await lerAssinaturas();
  const prontos = alunos.filter((a) => a.status === "ok" || a.status === "concluido").length;
  // Primeiro o que pede atenção, depois a fila por data, por último quem já está resolvido.
  const peso = (a: Aluno) => (a.status === "erro" ? 0 : situacao(a, hoje).chamar ? 1 : a.status === "ok" || a.status === "concluido" ? 3 : 2);
  const ordem = [...alunos].sort((a, b) => peso(a) - peso(b) || a.envio.localeCompare(b.envio));

  return (
    <div className="container max-w-2xl py-6 pb-16">
      <h1 className="font-heading text-4xl font-black uppercase tracking-tight">Assinaturas</h1>
      <p className="mt-1 text-zinc-600">
        Volta de todo mundo para o cartão. O robô manda o link no dia certo de cada um (10h, confere de novo às 19h) e avisa no ntfy.
      </p>

      <div className="mt-4 rounded-3xl bg-black p-5 text-white">
        <p className="text-sm text-caicara-yellow">no cartão</p>
        <p className="font-heading text-5xl font-black tabular-nums">
          {prontos} <span className="text-2xl text-zinc-400">de {alunos.length}</span>
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full bg-caicara-yellow" style={{ width: `${alunos.length ? (prontos / alunos.length) * 100 : 0}%` }} />
        </div>
        {atualizado ? <p className="mt-2 text-xs text-zinc-500">atualizado {dataCurta(atualizado)} {atualizado.slice(11, 16)}</p> : null}
      </div>

      <ul className="mt-6 grid gap-3">
        {ordem.map((a) => {
          const s = situacao(a, hoje);
          return (
            <li key={a.nome} className={`rounded-3xl bg-white p-4 ring-1 ${s.chamar || a.status === "erro" ? "ring-2 ring-red-400" : "ring-zinc-200"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold">{a.nome}</h2>
                  <p className="text-sm text-zinc-500">
                    todo dia {a.dia} · {brl(a.valor)}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${COR[s.cor]}`}>{s.rotulo}</span>
              </div>
              <p className="mt-2">{s.texto}</p>
              {a.obs ? <p className="mt-1 text-sm text-zinc-500">Obs.: {a.obs}</p> : null}
              {a.link ? (
                <a href={a.link} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-sm font-semibold underline">
                  {a.link}
                </a>
              ) : null}
              {a.historico?.length ? (
                <details className="mt-2">
                  <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-zinc-500">O que já aconteceu</summary>
                  <ul className="grid gap-1 text-sm text-zinc-600">
                    {a.historico.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
