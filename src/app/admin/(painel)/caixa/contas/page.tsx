import type { Metadata } from "next";
import Link from "next/link";
import { Check, RefreshCw, X } from "lucide-react";
import { exigirAdmin } from "@/lib/admin-auth";
import { hojeSP } from "@/lib/caixa";
import { NOME_CONTA, type Conta, type Mov, type Natureza } from "@/lib/financeiro/livro-contas";
import { lerConfirmacoes, livroContasDoMes } from "@/lib/financeiro/livro-contas-mes";
import { CATEGORIAS_ESCOLHA, NOME_CATEGORIA } from "@/lib/financeiro/movimentos";
import { confirmarCategoriaAction, categorizarAction } from "../../financeiro/actions";
import { MesNav, Recado, botaoClaro, botaoPreto, brl, dataCurta, mesDe } from "../../ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Todas as contas" };

const NOME_NATUREZA: Record<Natureza, string> = {
  entrada: "entrou",
  saida: "saiu",
  taxa: "taxa",
  interna: "entre contas",
  retirada: "foi para você",
  aporte: "você colocou",
  pessoal: "pessoal",
  ajuste: "ajuste",
};
const CONTAS: Conta[] = ["asaas", "inter", "mp", "caixa"];

export default async function TodasAsContasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; conta?: string; atualizar?: string; cat?: string; conf?: string }>;
}) {
  await exigirAdmin();
  const sp = await searchParams;
  const mes = mesDe(sp.mes, hojeSP());
  const filtro = CONTAS.includes(sp.conta as Conta) ? (sp.conta as Conta) : null;
  const [{ livro, fechamento, asaasErro }, confirmadas] = await Promise.all([livroContasDoMes(mes, { recarregar: Boolean(sp.atualizar) }), lerConfirmacoes(mes)]);
  const falhas = livro.checagens.filter((c) => !c.ok).length;
  const lista = livro.movimentos.filter((m) => !filtro || m.conta === filtro);
  const link = (extra: Record<string, string>) => `/admin/caixa/contas?${new URLSearchParams({ mes, ...extra })}`;

  return (
    <div className="container max-w-4xl py-6">
      <MesNav rota="/admin/caixa/contas" mes={mes} titulo="Todas as contas" />
      <p className="mt-2 text-center text-sm text-zinc-600">
        Asaas, Inter, Mercado Pago e o que foi lançado à mão. Transferência entre contas aparece, mas não conta duas vezes.
      </p>
      {asaasErro ? <Recado tipo="erro">O Asaas não respondeu agora: o livro está sem ele. Toque em Atualizar daqui a pouco.</Recado> : null}
      {sp.cat === "ok" ? <Recado tipo="ok">Categoria guardada: vale para os próximos com o mesmo nome.</Recado> : null}
      {sp.conf === "ok" ? <Recado tipo="ok">Confirmado.</Recado> : null}

      <div className="mt-5 grid grid-cols-3 gap-2">
        <Bloco rotulo="Entrou no box" valor={livro.box.entrou} cor="bg-caicara-yellow" />
        <Bloco rotulo="Saiu do box" valor={-livro.box.saiu} cor="bg-zinc-100" />
        <Bloco rotulo="Ficou" valor={livro.box.ficou} cor={livro.box.ficou < 0 ? "bg-red-700 text-white" : "bg-zinc-900 text-white"} />
      </div>
      <p className="mt-2 text-sm text-zinc-600">
        Dinheiro real que passou pelas contas do box (Asaas + Inter + Caixa). Foi para você: <strong>{brl(livro.box.retiradas)}</strong> · você
        colocou: <strong>{brl(livro.box.aportes)}</strong> · entre contas: {brl(livro.internas)}. Com o Mercado Pago junto: entrou{" "}
        {brl(livro.tudo.entrou)}, saiu {brl(livro.tudo.saiu)}.
      </p>

      <section className={`mt-6 rounded-3xl p-5 ring-1 ${falhas ? "bg-amber-50 ring-amber-200" : "bg-green-50 ring-green-200"}`}>
        <h2 className="font-heading text-2xl font-black uppercase">Conferência {falhas ? `(${falhas} para olhar)` : "ok"}</h2>
        <p className="text-xs text-zinc-600">Segunda forma: o saldo que cada banco informa tem que fechar com o que o livro somou, linha a linha.</p>
        <ul className="mt-3 grid gap-2 text-sm">
          {livro.checagens.map((c) => (
            <li key={c.texto} className="flex gap-2">
              {c.ok ? <Check className="h-5 w-5 shrink-0 text-green-700" /> : <X className="h-5 w-5 shrink-0 text-red-700" />}
              <span>{c.texto}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
        <h2 className="font-heading text-2xl font-black uppercase">Por conta</h2>
        <table className="mt-2 w-full text-sm">
          <thead className="text-left text-zinc-500">
            <tr>
              <th className="py-1">Conta</th>
              <th className="text-right">Entrou</th>
              <th className="text-right">Saiu</th>
              <th className="text-right">Saldo início → fim</th>
              <th className="text-right">Fecha?</th>
            </tr>
          </thead>
          <tbody>
            {livro.contas.map((r) => (
              <tr key={r.conta} className="border-t border-zinc-100">
                <td className="py-1.5">
                  <Link href={link({ conta: r.conta })} className="underline">
                    {NOME_CONTA[r.conta]}
                  </Link>
                </td>
                <td className="text-right">{brl(r.entrou)}</td>
                <td className="text-right">{brl(r.saiu)}</td>
                <td className="text-right text-zinc-600">{r.saldoInicial == null && r.saldoFinal == null ? "—" : `${r.saldoInicial == null ? "?" : brl(r.saldoInicial)} → ${r.saldoFinal == null ? "?" : brl(r.saldoFinal)}`}</td>
                <td className="text-right">{r.saldoBate === null ? "—" : r.saldoBate ? "✓" : "✗"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-zinc-500">Entrou e saiu da conta incluem transferências entre contas; o topo da página não.</p>
      </section>

      {fechamento ? (
        <section id="saidas" className="mt-6 scroll-mt-24 rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
          <h2 className="font-heading text-2xl font-black uppercase">O que o box pagou</h2>
          <p className="text-sm text-zinc-600">
            Separado por categoria. Abra, confira e toque em <strong>Está certo</strong>. Se algo estiver no lugar errado, troque: vale para os
            próximos com o mesmo nome.
          </p>
          <div className="mt-3 divide-y divide-zinc-100">
            {fechamento.saidas.map((b) => {
              const conf = confirmadas[b.categoria];
              const mudou = conf && (Math.abs(conf.total - b.valor) > 0.01 || conf.itens !== b.itens.length);
              return (
                <details key={b.categoria} className="py-3">
                  <summary className="flex cursor-pointer items-center justify-between gap-2">
                    <span>
                      {b.nome} <span className="text-xs text-zinc-500">({b.itens.length})</span>
                      {conf && !mudou ? <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800">conferido</span> : null}
                      {mudou ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">mudou depois de conferido</span> : null}
                    </span>
                    <span className="font-semibold tabular-nums">{brl(b.valor)}</span>
                  </summary>
                  <ul className="mt-2 grid gap-2 text-sm">
                    {b.itens.map((s, n) => (
                      <li key={n} className="rounded-2xl bg-zinc-50 p-2">
                        <div className="flex justify-between gap-2">
                          <span className="min-w-0 truncate">
                            {dataCurta(s.data)} · {s.contraparte} <span className="text-xs text-zinc-500">· {s.conta === "caixa" ? "Caixa" : NOME_CONTA[s.conta]}</span>
                          </span>
                          <span className="shrink-0 tabular-nums">{brl(s.valor)}</span>
                        </div>
                        {s.categoria !== "salario" ? (
                          <form action={categorizarAction} className="mt-1 flex gap-2">
                            <input type="hidden" name="mes" value={mes} />
                            <input type="hidden" name="volta" value="contas" />
                            <input type="hidden" name="quem" value={s.contraparte} />
                            <select name="categoria" defaultValue="" className="h-10 min-w-0 flex-1 rounded-xl border border-zinc-300 bg-white px-2 text-sm" aria-label={`Trocar categoria de ${s.contraparte}`}>
                              <option value="" disabled>
                                Trocar para…
                              </option>
                              {CATEGORIAS_ESCOLHA.map((c) => (
                                <option key={c} value={c}>
                                  {NOME_CATEGORIA[c]}
                                </option>
                              ))}
                            </select>
                            <button className="h-10 rounded-xl bg-black px-3 text-xs font-bold uppercase text-white">Trocar</button>
                          </form>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <form action={confirmarCategoriaAction} className="mt-2">
                    <input type="hidden" name="mes" value={mes} />
                    <input type="hidden" name="categoria" value={b.categoria} />
                    <input type="hidden" name="total" value={b.valor} />
                    <input type="hidden" name="itens" value={b.itens.length} />
                    <button className={`${conf && !mudou ? botaoClaro : botaoPreto} w-full`}>{conf && !mudou ? "Conferido · tocar desfaz" : "Está certo"}</button>
                    {conf && !mudou ? <input type="hidden" name="desfazer" value="1" /> : null}
                  </form>
                </details>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            Total que o box pagou: <strong>{brl(fechamento.saiu)}</strong> + taxas do Asaas {brl(fechamento.taxas)}. Inclui o seu salário fixo de R$ 1.500.
          </p>
        </section>
      ) : null}

      <section className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-2xl font-black uppercase">Tudo, linha a linha</h2>
          <div className="flex flex-wrap gap-1 text-xs">
            <Link href={link({})} className={`rounded-full px-3 py-1 ring-1 ring-zinc-300 ${!filtro ? "bg-black text-white" : ""}`}>
              Todas
            </Link>
            {CONTAS.map((k) => (
              <Link key={k} href={link({ conta: k })} className={`rounded-full px-3 py-1 ring-1 ring-zinc-300 ${filtro === k ? "bg-black text-white" : ""}`}>
                {NOME_CONTA[k]}
              </Link>
            ))}
          </div>
        </div>
        <ul className="mt-3 divide-y divide-zinc-100 text-sm">
          {lista.map((m) => (
            <Linha key={m.id} m={m} />
          ))}
          {!lista.length ? <li className="py-3 text-zinc-500">Nada neste mês.</li> : null}
        </ul>
      </section>

      <Link href={link({ atualizar: "1", ...(filtro ? { conta: filtro } : {}) })} className={`${botaoClaro} mt-6 w-full`}>
        <RefreshCw className="h-4 w-4" /> Atualizar
      </Link>
      <Link href={`/admin/caixa?mes=${mes}`} className={`${botaoClaro} mt-3 w-full`}>
        Voltar ao Caixa
      </Link>
    </div>
  );
}

function Linha({ m }: { m: Mov }) {
  const apagada = m.natureza === "interna" || m.natureza === "ajuste";
  return (
    <li className={`flex justify-between gap-2 py-2 ${apagada ? "text-zinc-400" : ""}`}>
      <span className="min-w-0">
        <span className="block truncate">
          {dataCurta(m.data)} · {m.quem}
        </span>
        <span className="text-xs text-zinc-500">
          {NOME_CONTA[m.conta]} · {m.rotulo} · {NOME_NATUREZA[m.natureza]}
        </span>
      </span>
      <span className={`shrink-0 font-semibold tabular-nums ${m.valor < 0 && !apagada ? "text-red-700" : ""}`}>{brl(m.valor)}</span>
    </li>
  );
}

function Bloco({ rotulo, valor, cor }: { rotulo: string; valor: number; cor: string }) {
  return (
    <div className={`rounded-2xl p-3 ${cor}`}>
      <p className="text-xs font-bold uppercase">{rotulo}</p>
      <p className="mt-1 font-heading text-xl font-black tabular-nums sm:text-2xl">{brl(valor)}</p>
    </div>
  );
}
