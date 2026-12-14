import type { Metadata } from "next";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { exigirAdmin } from "@/lib/admin-auth";
import { arvore, listar, nivelOptions, vinculoOptions } from "@/lib/arvore";
import { formatWhatsapp } from "@/lib/contato";
import { BotaoAcao } from "../BotaoAcao";
import { adicionarAction, presenteAction, removerAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Árvore de Natal" };

export default async function ArvoreAdminPage({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  await exigirAdmin();
  const sp = await searchParams;
  const lista = [...(await listar())].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const presentes = lista.filter((i) => i.presente).length;
  const campo = "h-14 rounded-2xl border border-zinc-300 bg-white px-4 text-lg";

  return (
    <div className="container py-6">
      <h1 className="font-heading text-4xl uppercase">Árvore de Natal</h1>
      <p className="mt-1 text-zinc-600">{arvore.dataLabel}. Página: caicara.store/arvore</p>

      {sp.ok ? <p className="mt-4 rounded-2xl bg-green-100 p-4 font-semibold text-green-800">Inscrição adicionada.</p> : null}
      {sp.erro ? <p className="mt-4 rounded-2xl bg-red-100 p-4 font-semibold text-red-700">Confere nome, WhatsApp e as opções.</p> : null}

      <p className="mt-6 text-2xl font-extrabold">
        {lista.length} {lista.length === 1 ? "inscrito" : "inscritos"}
        {arvore.vagas ? ` de ${arvore.vagas}` : ""}, {presentes} com check-in
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
        {Object.entries(vinculoOptions).map(([k, v]) => (
          <span key={k} className="rounded-full bg-white px-3 py-1 ring-1 ring-zinc-200">
            {v}: {lista.filter((i) => i.vinculo === k).length}
          </span>
        ))}
        {Object.entries(nivelOptions).map(([k, v]) => (
          <span key={k} className="rounded-full bg-zinc-100 px-3 py-1">
            {v}: {lista.filter((i) => i.nivel === k).length}
          </span>
        ))}
      </div>

      <ul className="mt-6 grid gap-3">
        {lista.map((i) => (
          <li key={i.whatsapp} className="rounded-3xl border border-zinc-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-lg font-bold">
                  {i.presente ? <CheckCircle2 className="h-5 w-5 text-green-600" /> : null}
                  {i.nome}
                </p>
                <p className="mt-1 text-sm text-zinc-600">
                  {vinculoOptions[i.vinculo]}, {nivelOptions[i.nivel].toLowerCase()}
                </p>
              </div>
              <a
                href={`https://wa.me/${i.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-zinc-100 px-4 text-sm font-bold"
              >
                <MessageCircle className="h-4 w-4" />
                {formatWhatsapp(i.whatsapp)}
              </a>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <BotaoAcao
                acao={presenteAction.bind(null, i.whatsapp, !i.presente)}
                className={i.presente ? "border border-zinc-300 bg-white text-zinc-700" : "bg-caicara-yellow text-black"}
              >
                {i.presente ? "Desfazer check-in" : "Check-in"}
              </BotaoAcao>
              <BotaoAcao
                acao={removerAction.bind(null, i.whatsapp)}
                className="border border-zinc-300 bg-white text-zinc-700"
                confirmar={`Tirar ${i.nome} da lista?`}
              >
                Tirar
              </BotaoAcao>
            </div>
          </li>
        ))}
      </ul>
      {lista.length === 0 ? <p className="mt-2 text-zinc-600">Ninguém inscrito ainda. Divulga caicara.store/arvore.</p> : null}

      <details className="mt-8 rounded-3xl border border-zinc-200 bg-white p-5">
        <summary className="cursor-pointer text-lg font-bold">Adicionar inscrição no balcão</summary>
        <form action={adicionarAction} className="mt-4 grid gap-3">
          <input name="nome" required aria-label="Nome" placeholder="Nome" className={campo} />
          <input name="whatsapp" required inputMode="tel" aria-label="WhatsApp com DDD" placeholder="WhatsApp com DDD" className={campo} />
          <select name="vinculo" required aria-label="Aluno, TotalPass ou de fora" className={campo}>
            {Object.entries(vinculoOptions).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select name="nivel" required defaultValue="adaptado" aria-label="Como vai fazer" className={campo}>
            {Object.entries(nivelOptions).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <button className="h-14 rounded-full bg-black px-5 font-bold text-caicara-yellow">Adicionar</button>
        </form>
      </details>
    </div>
  );
}
