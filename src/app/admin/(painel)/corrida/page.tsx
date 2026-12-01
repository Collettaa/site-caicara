import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { exigirAdmin } from "@/lib/admin-auth";
import { corridaBambu, descreverItens, formatWhatsapp, listInscricoes, tamanhos } from "@/lib/corrida-bambu";
import { TREINAO_LINK_ATE, tokenTreinao, total, type VendaTreinao } from "@/lib/treinao-camisetas";
import { dadosDoTreinao } from "@/lib/treinao-camisetas-dados";
import { contar, dadosFunil, montarFunil, type LinhaFunil } from "@/lib/corrida-funil";
import { listarPasses, passeTreinao } from "@/lib/passe-treinao";
import { BotaoAcao } from "../BotaoAcao";
import { marcarEtapaAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Treinão" };

function Zap({ whatsapp, nome }: { whatsapp: string; nome: string }) {
  if (!whatsapp) return null;
  return (
    <a
      href={`https://wa.me/${whatsapp}`}
      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-black"
      aria-label={`WhatsApp de ${nome}`}
    >
      <MessageCircle className="h-5 w-5" />
    </a>
  );
}

const SITUACAO: Record<VendaTreinao["situacao"], [string, string]> = {
  entregar: ["pago · falta entregar", "bg-amber-100 text-amber-800"],
  sem_peca: ["pago SEM PEÇA · trocar tamanho", "bg-red-100 text-red-800"],
  entregue: ["entregue", "bg-green-100 text-green-800"],
};

const FILTROS = {
  todos: ["Todos", () => true],
  sem: ["Sem mensagem", (l) => !l.enviada],
  enviada: ["Mensagem enviada", (l) => l.enviada && !l.passe && !l.etapa],
  agendou: ["Agendou", (l) => !!l.passe && !l.etapa],
  veio: ["Veio", (l) => l.etapa === "veio"],
  matriculou: ["Matriculou", (l) => l.etapa === "matriculou"],
} satisfies Record<string, [string, (l: LinhaFunil) => boolean]>;
type Filtro = keyof typeof FILTROS;

const diaHora = (p: { data: string; hora: string }) => {
  const [, m, d] = p.data.split("-");
  return `${d}/${m} · ${p.hora}`;
};

export default async function CorridaAdminPage({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
  await exigirAdmin();
  const { f, q } = await searchParams;
  const filtro: Filtro = f && f in FILTROS ? (f as Filtro) : "todos";
  const busca = (q ?? "").trim().toLocaleLowerCase("pt-BR");
  const buscaNum = busca.replace(/\D/g, "");
  // Mesma conta do link da entrega: loja (desde 25/11) + /bambu antigo, estoque da loja.
  const { vendas, estoque, resumo: r, aguardando, pendentesBambu } = await dadosDoTreinao();
  const inscritos = (await listInscricoes()).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const { enviados, marcas } = await dadosFunil();
  const funil = montarFunil(inscritos, await listarPasses(), enviados, marcas);
  const c = contar(funil);
  const visiveis = funil
    .filter(FILTROS[filtro][1])
    .filter((l) => !busca || l.nome.toLocaleLowerCase("pt-BR").includes(busca) || (buscaNum.length >= 4 && l.whatsapp.includes(buscaNum)));
  const lista = [...vendas].sort((a, b) => (b.pagoEm ?? "").localeCompare(a.pagoEm ?? ""));
  const linkEntrega = `https://caicara.store/camisetas-treinao/${tokenTreinao()}`;
  const [, mes, dia] = TREINAO_LINK_ATE.split("-");

  return (
    <div className="container max-w-2xl py-6">
      <h1 className="font-heading text-4xl font-black uppercase tracking-tight">Treinão do Bambu Gastro Bar</h1>
      <p className="mt-1 text-zinc-600">
        {corridaBambu.dateLabel}, {corridaBambu.hora} · camiseta vendida na loja (caicara.store/loja/{corridaBambu.camiseta.slugLoja})
      </p>
      <h2 className="mt-6 font-heading text-2xl font-black uppercase">Quem correu · semana grátis</h2>
      <p className="mt-1 text-sm text-zinc-600">
        Mensagem do bônus → agendou no caicara.store/passe (até {passeTreinao.agendarAteLabel}, aula até{" "}
        {passeTreinao.comecarAteLabel}) → veio → matriculou. A condição especial é contada só no box.
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {(
          [
            ["inscritos", c.inscritos, "bg-zinc-100"],
            ["mensagem", c.enviadas, "bg-zinc-100"],
            ["agendaram", c.agendaram, "bg-caicara-yellow"],
            ["vieram", c.vieram, "bg-zinc-900 text-white"],
            ["matricularam", c.matricularam, "bg-green-600 text-white"],
          ] as const
        ).map(([rotulo, n, cor]) => (
          <div key={rotulo} className={`rounded-3xl p-3 ${cor}`}>
            <p className="font-heading text-4xl font-black leading-none">{n}</p>
            <p className="mt-1 text-xs font-bold uppercase">{rotulo}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {(Object.keys(FILTROS) as Filtro[]).map((k) => (
          <a
            key={k}
            href={`/admin/corrida?f=${k}`}
            className={`inline-flex h-11 shrink-0 items-center rounded-full px-4 text-xs font-bold uppercase ${k === filtro ? "bg-black text-white" : "bg-zinc-100"}`}
          >
            {FILTROS[k][0]} · {funil.filter(FILTROS[k][1]).length}
          </a>
        ))}
      </div>
      <form className="mt-2 flex gap-2" action="/admin/corrida">
        <input type="hidden" name="f" value={filtro} />
        <input name="q" defaultValue={q ?? ""} placeholder="Buscar nome ou número" className="h-12 flex-1 rounded-full border border-zinc-300 px-4" />
        <button className="h-12 rounded-full bg-black px-5 text-sm font-bold uppercase text-white">Buscar</button>
      </form>
      <ul className="mt-3 grid gap-2">
        {visiveis.map((l) => (
          <li key={l.whatsapp} className="rounded-3xl border border-zinc-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-bold leading-tight">{l.nome}</p>
                <p className="text-sm text-zinc-600">{formatWhatsapp(l.whatsapp)}</p>
                <p className="mt-1 flex flex-wrap gap-1 text-xs font-bold">
                  <span className={`rounded-full px-2 py-0.5 ${l.enviada ? "bg-zinc-200" : "bg-zinc-50 text-zinc-400"}`}>
                    {l.enviada ? "mensagem enviada" : "sem mensagem"}
                  </span>
                  {l.passe ? <span className="rounded-full bg-caicara-yellow px-2 py-0.5">aula {diaHora(l.passe)}</span> : null}
                  {l.etapa === "veio" ? <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-white">veio</span> : null}
                  {l.etapa === "matriculou" ? <span className="rounded-full bg-green-600 px-2 py-0.5 text-white">matriculou</span> : null}
                  {l.etapa === "nao" ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-red-800">não vai</span> : null}
                </p>
              </div>
              <Zap whatsapp={l.whatsapp} nome={l.nome} />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {l.etapa === "veio" || l.etapa === "matriculou" ? (
                <BotaoAcao acao={marcarEtapaAction.bind(null, l.whatsapp, null)} className="bg-zinc-100 text-zinc-700">
                  Desfazer
                </BotaoAcao>
              ) : (
                <BotaoAcao acao={marcarEtapaAction.bind(null, l.whatsapp, "veio")} className="bg-zinc-900 text-white">
                  Veio
                </BotaoAcao>
              )}
              <BotaoAcao
                acao={marcarEtapaAction.bind(null, l.whatsapp, l.etapa === "matriculou" ? "veio" : "matriculou")}
                className={l.etapa === "matriculou" ? "bg-zinc-100 text-zinc-700" : "bg-green-600 text-white"}
              >
                {l.etapa === "matriculou" ? "Tirar matr." : "Matriculou"}
              </BotaoAcao>
              <BotaoAcao
                acao={marcarEtapaAction.bind(null, l.whatsapp, l.etapa === "nao" ? null : "nao")}
                className="bg-zinc-100 text-zinc-700"
              >
                {l.etapa === "nao" ? "Volta" : "Não vai"}
              </BotaoAcao>
            </div>
          </li>
        ))}
      </ul>
      {visiveis.length === 0 ? <p className="mt-3 text-zinc-500">Ninguém nesse filtro.</p> : null}

      <h2 className="mt-10 font-heading text-2xl font-black uppercase">Camisetas</h2>
      <div className="mt-3 grid grid-cols-3 gap-3">
        <div className="rounded-3xl bg-caicara-yellow p-4">
          <p className="font-heading text-5xl font-black leading-none">{inscritos.length}</p>
          <p className="mt-1 text-sm font-bold">inscritos</p>
        </div>
        <div className="rounded-3xl bg-zinc-900 p-4 text-white">
          <p className="font-heading text-5xl font-black leading-none">{total(r.vendidas)}</p>
          <p className="mt-1 text-sm font-bold">camisetas pagas</p>
        </div>
        <div className="rounded-3xl bg-zinc-100 p-4">
          <p className="font-heading text-5xl font-black leading-none">{total(r.entregues)}</p>
          <p className="mt-1 text-sm font-bold">entregues</p>
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-3xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-600">
            <tr>
              <th className="px-4 py-2">Tamanho</th>
              <th className="px-4 py-2 text-right">Pagas</th>
              <th className="px-4 py-2 text-right">Entregues</th>
              <th className="px-4 py-2 text-right">Falta entregar</th>
              <th className="px-4 py-2 text-right">Sobram na loja</th>
            </tr>
          </thead>
          <tbody>
            {tamanhos.map((t) => (
              <tr key={t} className="border-t border-zinc-100">
                <th className="px-4 py-2 font-bold">{t}</th>
                <td className="px-4 py-2 text-right font-bold tabular-nums">{r.vendidas[t] ?? 0}</td>
                <td className="px-4 py-2 text-right tabular-nums">{r.entregues[t] ?? 0}</td>
                <td className="px-4 py-2 text-right tabular-nums">{r.faltam[t] ?? 0}</td>
                <td className="px-4 py-2 text-right tabular-nums text-zinc-500">{estoque[t] ?? 0}</td>
              </tr>
            ))}
            <tr className="border-t border-zinc-200 bg-zinc-50 font-bold">
              <th className="px-4 py-2">Total</th>
              <td className="px-4 py-2 text-right tabular-nums">{total(r.vendidas)}</td>
              <td className="px-4 py-2 text-right tabular-nums">{total(r.entregues)}</td>
              <td className="px-4 py-2 text-right tabular-nums">{total(r.faltam)}</td>
              <td className="px-4 py-2 text-right tabular-nums">{total(estoque)}</td>
            </tr>
          </tbody>
        </table>
        <p className="border-t border-zinc-100 px-4 py-2 text-xs text-zinc-500">
          {total(aguardando) ? `${total(aguardando)} peça(s) aguardando pagamento (não entram em "pagas"). ` : ""}
          Pago com atraso entra sozinho. Estoque para repor: aba Produtos.
        </p>
      </div>

      <div className="mt-3 rounded-3xl border border-zinc-200 bg-white p-4 text-sm">
        <p className="font-bold">Link de quem entrega (sem senha, só essa camiseta, vale até {dia}/{mes})</p>
        <a href={linkEntrega} className="mt-1 block break-all text-blue-700 underline">
          {linkEntrega}
        </a>
      </div>

      <h2 className="mt-8 font-heading text-2xl font-black uppercase">Camisetas pagas · {lista.length} pedidos</h2>
      <ul className="mt-3 grid gap-2">
        {lista.map((v) => {
          const [texto, cor] = SITUACAO[v.situacao];
          return (
            <li key={v.chave} className="flex items-center justify-between gap-3 rounded-3xl border border-zinc-200 bg-white p-4">
              <div>
                <p className="text-lg font-bold">{v.nome}</p>
                <p className="text-sm text-zinc-600">{v.whatsapp ? formatWhatsapp(v.whatsapp) : "sem WhatsApp"}</p>
                <p className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-bold ${cor}`}>
                  {Object.entries(v.itens)
                    .map(([t, n]) => `${n} ${t}`)
                    .join(", ")}{" "}
                  · {texto} · {v.origem === "loja" ? "loja" : "/bambu"}
                </p>
              </div>
              <Zap whatsapp={v.whatsapp} nome={v.nome} />
            </li>
          );
        })}
      </ul>
      {lista.length === 0 ? <p className="mt-3 text-zinc-500">Nenhuma camiseta paga ainda.</p> : null}

      {pendentesBambu.length > 0 ? (
        <>
          <h2 className="mt-8 font-heading text-xl font-black uppercase text-zinc-500">Não pagaram (/bambu antigo)</h2>
          <ul className="mt-3 grid gap-2">
            {pendentesBambu.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 rounded-3xl bg-zinc-100 p-4 text-zinc-600">
                <div>
                  <p className="font-bold">{p.nome}</p>
                  <p className="text-sm">
                    {descreverItens(p.itens)} · {p.forma === "cartao" ? "cartão" : "Pix"} · pendente no Asaas
                  </p>
                </div>
                <Zap whatsapp={p.whatsapp} nome={p.nome} />
              </li>
            ))}
          </ul>
        </>
      ) : null}

    </div>
  );
}
