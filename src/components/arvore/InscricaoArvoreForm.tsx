"use client";

import { useState } from "react";
import { Loader2, MessageCircle } from "lucide-react";
import type { Nivel, Vinculo } from "@/lib/arvore";
import s from "./arvore.module.css";

const VINCULOS: [Vinculo, string][] = [
  ["aluno", "Aluno Caiçara"],
  ["totalpass", "TotalPass"],
  ["fora", "De fora"],
];
const NIVEIS: [Nivel, string, string][] = [
  ["completo", "Completo", "Os movimentos como estão na árvore"],
  ["adaptado", "Adaptado", "Versão mais leve, com ajuda do coach"],
  ["primeira", "Nunca treinei", "A gente te acompanha desde o aquecimento"],
];

/** Combinado com o box em 12/12/2026: TotalPass reserva a vaga; de fora sem TotalPass paga aula avulsa. */
const AVISO_VINCULO: Partial<Record<Vinculo, { form: string; fim: string }>> = {
  totalpass: {
    form: "Com TotalPass você não paga aula avulsa, mas precisa reservar a vaga. A gente confirma no WhatsApp.",
    fim: "TotalPass precisa de vaga reservada, e é por lá que a gente confirma a sua.",
  },
  fora: {
    form: "A aula avulsa é R$ 25. Tem TotalPass? Marca TotalPass aqui em cima.",
    fim: "É por lá que a gente confirma sua vaga e combina o pagamento da aula avulsa, R$ 25.",
  },
};

const campo = "h-14 w-full border-2 border-preto bg-white px-4 text-lg";

export function InscricaoArvoreForm({ whatsappFinal, dataLabel }: { whatsappFinal: string; dataLabel: string }) {
  const [status, setStatus] = useState<"idle" | "enviando" | "feito">("idle");
  const [erro, setErro] = useState("");
  const [vinculo, setVinculo] = useState<Vinculo | null>(null);
  const aviso = vinculo ? AVISO_VINCULO[vinculo] : undefined;

  async function enviar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    const dados = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("enviando");
    try {
      const r = await fetch("/api/arvore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });
      const resposta = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErro(resposta.error ?? "Não deu pra enviar. Tenta de novo.");
        setStatus("idle");
        return;
      }
      setStatus("feito");
    } catch {
      setErro("Sem conexão. Confere a internet e tenta de novo.");
      setStatus("idle");
    }
  }

  if (status === "feito") {
    return (
      <div className={`${s.etiqueta} px-6 pb-8 pt-20 sm:px-10`} role="status">
        <h3 className="titulo-arte">
          <span className="forte text-5xl">Seu nome tá na árvore!</span>
        </h3>
        <p className="mt-4 text-lg">{dataLabel}. Chega 15 minutos antes para aquecer.</p>
        <p className="mt-3 text-lg">
          Falta um passo: manda <strong>ÁRVORE</strong> no WhatsApp do box.{" "}
          {aviso?.fim ?? "É por lá que a gente confirma sua vaga."}
        </p>
        <a href={whatsappFinal} target="_blank" rel="noopener noreferrer" className="btn mt-6 w-full bg-[#25d366] text-preto">
          <MessageCircle className="h-5 w-5" />
          Mandar ÁRVORE no WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className={`${s.etiqueta} grid gap-7 px-6 pb-8 pt-20 sm:px-10`}>
      <label className="grid gap-2 text-lg font-bold">
        Nome
        <input required minLength={2} maxLength={80} name="nome" autoComplete="name" className={`${campo} font-normal`} />
      </label>
      <label className="grid gap-2 text-lg font-bold">
        WhatsApp com DDD
        <input required name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" className={`${campo} font-normal`} />
      </label>

      <fieldset>
        <legend className="mb-2 text-lg font-bold">Você é</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {VINCULOS.map(([valor, rotulo]) => (
            <label key={valor} className={s.opcao}>
              <input required type="radio" name="vinculo" value={valor} className="sr-only" onChange={() => setVinculo(valor)} />
              {rotulo}
            </label>
          ))}
        </div>
        {aviso ? <p className="mt-2 text-zinc-700" aria-live="polite">{aviso.form}</p> : null}
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-lg font-bold">Como você vai fazer</legend>
        <div className="grid gap-2">
          {NIVEIS.map(([valor, rotulo, texto]) => (
            <label key={valor} className={s.opcao}>
              <input required type="radio" name="nivel" value={valor} className="sr-only" />
              <span>
                {rotulo}
                <span className="block text-base font-normal opacity-80">{texto}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <input type="text" name="site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {erro ? (
        <p role="alert" className="border-2 border-red-700 bg-red-50 px-4 py-3 font-semibold text-red-800">
          {erro}
        </p>
      ) : null}

      <button type="submit" disabled={status === "enviando"} className="btn btn-amarelo min-h-16 text-lg disabled:opacity-60">
        {status === "enviando" ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
        Fazer minha inscrição
      </button>
    </form>
  );
}
