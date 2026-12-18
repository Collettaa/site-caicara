import type { Metadata } from "next";
import Link from "next/link";
import { Download, RefreshCw, Trash2 } from "lucide-react";
import { exigirAdmin } from "@/lib/admin-auth";
import { FORMAS, NOME_FORMA, hojeSP } from "@/lib/caixa";
import { type DiaCaixa, livroCompleto } from "@/lib/caixa-livro";
import { NOME_CONTA } from "@/lib/financeiro/livro-contas";
import { BotaoAcao } from "../BotaoAcao";
import { Recado, MesNav, Secao, botaoClaro, botaoPreto, brl, campo, dataCurta, diaSemana, mesDe } from "../ui";
import { apagarLancamentoAction, lancarAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Caixa" };

// Colunas do livro: no celular Dia · Entrou · Saiu · Saldo; do sm pra cima abre Asaas, Inter, À mão, Mercado Pago e TotalPass.
const grade =
  "grid grid-cols-[3.4rem_1fr_1fr_1fr] items-center gap-x-2 sm:grid-cols-[4.5rem_repeat(3,1fr)_1fr_1fr_1fr_1fr_1fr]";
const num = "text-right font-heading tabular-nums";
const soSm = "hidden sm:block";

export default async function CaixaPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; atualizar?: string; ok?: string; erro?: string; dia?: string }>;
}) {
  await exigirAdmin();
  const sp = await searchParams;
  const mes = mesDe(sp.mes, hojeSP());
  const { hoje, dias, soma, contas, previsao, asaasErro, saldos, alertas, totalpassImportado } = await livroCompleto(mes, {
    recarregar: Boolean(sp.atualizar),
  });
  const faltaCobrir = Math.max(0, contas.total - soma.entrou);
  const cobertura = contas.total ? Math.min(100, Math.round((soma.entrou / contas.total) * 100)) : null;

  return (
    <div className="container max-w-4xl py-6">
      <MesNav rota="/admin/caixa" mes={mes} titulo="Caixa" />
      <Link href={`/admin/caixa/contas?mes=${mes}`} className={`${botaoPreto} mt-4 w-full ${alertas ? "bg-amber-600" : ""}`}>
        {alertas ? `Conferência: ${alertas} para olhar` : "Conferência das 3 contas ok"} · ver tudo linha a linha
      </Link>

      {sp.ok ? <Recado tipo="ok">{sp.ok === "saida" ? "Saída lançada." : "Entrada lançada."}</Recado> : null}
      {sp.erro ? <Recado tipo="erro">Falta o valor ou a data.</Recado> : null}

      {/* Espelho do mês: box = Asaas + Inter + lançado à mão */}
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        <Placar rotulo="Entrou" valor={soma.entrou} sub={`Asaas ${brl(soma.asaas)} · Inter ${brl(soma.inter)} · à mão ${brl(soma.caixa)}`} />
        <Placar rotulo="Saiu" valor={soma.saiu} sub="contas, equipe, Pix e taxas (Asaas + Inter + à mão)" />
        <Placar rotulo="Sobrou no box" valor={soma.resultado} sub="entrou menos saiu" />
      </div>
      <div className="mt-2 rounded-3xl bg-black p-4 text-white">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="text-sm font-semibold text-caicara-yellow">Sobrou de verdade</span>
          <span className={`font-heading text-2xl font-black tabular-nums ${soma.deVerdade < 0 ? "text-red-400" : ""}`}>{brl(soma.deVerdade)}</span>
        </p>
        <p className="mt-1 text-sm text-zinc-300">
          {soma.paraVoce > 0 ? (
            <>
              Foi <strong className="text-white">{brl(soma.paraVoce)}</strong> para a sua conta e cartão (parte é do box, parte é sua).{" "}
            </>
          ) : soma.paraVoce < 0 ? (
            <>
              Você colocou <strong className="text-white">{brl(-soma.paraVoce)}</strong> no box.{" "}
            </>
          ) : null}
          É o quanto o saldo do Asaas + Inter + à mão mudou no mês: bate com os bancos.
        </p>
      </div>
      <p className="mt-1 text-sm text-zinc-500">
        Mercado Pago (sua conta, mista) no mês: {brl(soma.mp)} · Saldo agora: Asaas {saldos.asaas == null ? "—" : brl(saldos.asaas)} · Inter {saldos.inter == null ? "—" : brl(saldos.inter)} (pelo extrato) ·
        Mercado Pago {saldos.mp == null ? "—" : brl(saldos.mp)}
      </p>

      {previsao ? (
        <Link
          href={`/admin/contas?mes=${mes}#previsao`}
          className={`mt-3 block rounded-3xl p-4 ring-1 ${previsao.menor.saldo < 0 ? "bg-red-50 ring-red-300" : "bg-white ring-zinc-200"}`}
        >
          <p className="text-sm font-semibold text-zinc-500">Até o fim do mês</p>
          <p className="mt-1 text-lg">
            {previsao.menor.saldo < 0 ? (
              <>
                <strong className="text-red-600">Vai faltar {brl(-previsao.menor.saldo)}</strong> em {dataCurta(previsao.menor.data)}.
              </>
            ) : (
              <>
                Dá para pagar tudo. Menor saldo: <strong>{brl(previsao.menor.saldo)}</strong> em {dataCurta(previsao.menor.data)}.
              </>
            )}
          </p>
          <p className="mt-1 text-sm text-zinc-500">Saldo de agora + TotalPass que falta cair − contas que faltam. Sem contar mensalidade que ainda vai entrar.</p>
        </Link>
      ) : null}

      <div className="mt-3 grid gap-2 sm:grid-cols-2 sm:gap-3">
        <Link href={`/admin/contas?mes=${mes}`} className="block rounded-3xl bg-white p-4 ring-1 ring-zinc-200">
          <p className="text-sm font-semibold text-zinc-500">Contas do mês</p>
          {contas.total ? (
            <>
              <p className="mt-1 text-lg">
                <strong>{brl(contas.falta)}</strong> para pagar de {brl(contas.total)}
                {contas.atrasadas ? <span className="font-bold text-red-600"> · {contas.atrasadas} atrasada{contas.atrasadas > 1 ? "s" : ""}</span> : null}
              </p>
              <div className="mt-3 h-3 rounded-full bg-zinc-100" aria-hidden>
                <div className="h-3 rounded-full bg-caicara-yellow" style={{ width: `${cobertura}%` }} />
              </div>
              <p className="mt-2 text-sm text-zinc-600">
                {faltaCobrir > 0 ? (
                  <>
                    Para cobrir as contas do mês ainda precisa entrar <strong>{brl(faltaCobrir)}</strong>.
                  </>
                ) : (
                  "O que entrou já cobre as contas do mês."
                )}
              </p>
            </>
          ) : (
            <p className="mt-1 text-lg">Nenhuma conta cadastrada. Toque para pôr Maria, Grazy, aluguel…</p>
          )}
        </Link>
        <div className="rounded-3xl border-2 border-dashed border-[#6250d6]/40 bg-[#6250d6]/5 p-4">
          <p className="text-sm font-semibold text-[#4b3db0]">TotalPass · previsto</p>
          <p className="mt-1 text-lg">
            <strong>{brl(soma.totalpass)}</strong> de {soma.checkins} check-ins
          </p>
          <p className="mt-2 text-sm text-zinc-600">
            Não soma no caixa: vira dinheiro quando o depósito cai no Inter.{" "}
            {!totalpassImportado ? (
              <Link href={`/admin/financeiro?mes=${mes}#totalpass`} className="font-semibold underline">
                Importar planilha
              </Link>
            ) : null}
          </p>
        </div>
      </div>
      {asaasErro ? <p className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">{asaasErro}</p> : null}

      <Secao titulo="Lançar" id="lancar">
        <form action={lancarAction} className="grid gap-2">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Entrou ou saiu">
            <Opcao nome="tipo" valor="entrada" padrao>
              + Entrou
            </Opcao>
            <Opcao nome="tipo" valor="saida">
              − Saiu
            </Opcao>
          </div>
          <div className="grid grid-cols-[8rem_1fr] gap-2">
            <input name="valor" inputMode="decimal" required placeholder="R$ 0,00" aria-label="Valor" className={`${campo} font-heading text-xl`} />
            <input name="descricao" maxLength={200} placeholder="Do quê? Ex.: avulsa Ana, água" aria-label="Descrição" className={campo} />
          </div>
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2 max-sm:grid-cols-2">
            <select name="forma" aria-label="Forma" className={campo} defaultValue="dinheiro">
              {FORMAS.map((f) => (
                <option key={f} value={f}>
                  {NOME_FORMA[f]}
                </option>
              ))}
            </select>
            <input name="data" type="date" required defaultValue={hoje} max={hoje} aria-label="Data (pode ser dia que passou)" className={campo} />
            <button className={`${botaoPreto} max-sm:col-span-2`}>Lançar</button>
          </div>
          <p className="text-xs text-zinc-500">
            Só o que não passa por banco ligado: dinheiro vivo, maquininha. Asaas, Inter e Mercado Pago já entram sozinhos — lançar de novo conta
            em dobro.
          </p>
        </form>
      </Secao>

      <Secao
        titulo="Livro do mês"
        extra={
          <a href={`/admin/caixa.csv?mes=${mes}`} className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm font-bold ring-1 ring-zinc-300">
            <Download className="h-4 w-4" /> CSV
          </a>
        }
      >
        {dias.length === 0 ? (
          <p className="text-zinc-500">Mês ainda não começou.</p>
        ) : (
          <div className="-mx-4 sm:-mx-5">
            <div className={`${grade} border-b-2 border-black px-4 pb-2 text-xs font-bold text-zinc-500 sm:px-5`}>
              <span>Dia</span>
              <span className={`${soSm} text-right`}>Asaas</span>
              <span className={`${soSm} text-right`}>Inter</span>
              <span className={`${soSm} text-right`}>À mão</span>
              <span className="text-right">Entrou</span>
              <span className="text-right">Saiu</span>
              <span className="text-right">Saldo</span>
              <span className={`${soSm} text-right`}>Merc. Pago</span>
              <span className={`${soSm} text-right text-[#4b3db0]`}>TotalPass*</span>
            </div>
            {[...dias].reverse().map((d) => (
              <LinhaDia key={d.dia} d={d} hoje={hoje} mes={mes} aberto={sp.dia === d.dia} />
            ))}
            <div className={`${grade} border-t-2 border-black px-4 pt-3 font-bold sm:px-5`}>
              <span>Mês</span>
              <span className={`${num} ${soSm}`}>{brl(soma.asaas)}</span>
              <span className={`${num} ${soSm}`}>{brl(soma.inter)}</span>
              <span className={`${num} ${soSm}`}>{brl(soma.caixa)}</span>
              <span className={num}>{brl(soma.entrou)}</span>
              <span className={num}>{brl(soma.saiu)}</span>
              <span className={`${num} ${soma.resultado < 0 ? "text-red-600" : ""}`}>{brl(soma.resultado)}</span>
              <span className={`${num} ${soSm}`}>{brl(soma.mp)}</span>
              <span className={`${num} ${soSm} text-[#4b3db0]`}>{brl(soma.totalpass)}</span>
            </div>
            <p className="mt-3 px-4 text-xs text-zinc-500 sm:px-5">
              Asaas, Inter e À mão = entradas. Entrou, Saiu e Saldo são do box. Mercado Pago é a sua conta (mista): fora do saldo. Transferência
              entre contas aparece cinza e não soma. *TotalPass é previsto. Toque no dia para ver cada linha.
            </p>
          </div>
        )}
      </Secao>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link href={`/admin/caixa?mes=${mes}&atualizar=1`} className={botaoClaro}>
          <RefreshCw className="h-4 w-4" /> Atualizar
        </Link>
        <Link href="/admin/financeiro/balanco" className={botaoClaro}>
          Balanço e gráficos
        </Link>
      </div>
    </div>
  );
}

const COR_CONTA: Record<string, string> = { asaas: "bg-green-600", inter: "bg-orange-500", mp: "bg-sky-500" };

function LinhaDia({ d, hoje, mes, aberto }: { d: DiaCaixa; hoje: string; mes: string; aberto: boolean }) {
  const vazio = !d.movs.length && !d.lancamentos.length && !d.checkins;
  const ehHoje = d.dia === hoje;
  const fimDeSemana = ["sáb", "dom"].includes(diaSemana(d.dia));
  // taxas do Asaas do dia numa linha só
  const taxas = d.movs.filter((m) => m.natureza === "taxa").reduce((t, m) => t + m.valor, 0);
  const linhas = d.movs.filter((m) => m.natureza !== "taxa");
  return (
    <details id={`d-${d.dia}`} open={aberto} className={`group scroll-mt-24 border-b border-zinc-100 ${ehHoje ? "bg-caicara-yellow/25" : ""}`}>
      <summary
        className={`${grade} min-h-12 cursor-pointer list-none px-4 py-2 sm:px-5 [&::-webkit-details-marker]:hidden ${vazio ? "text-zinc-300" : ""} ${ehHoje ? "bg-caicara-yellow/40" : "group-open:bg-zinc-50"}`}
      >
        <span className="leading-tight">
          <span className="font-heading text-lg font-black">{d.dia.slice(8)}</span>{" "}
          <span className={`text-xs ${fimDeSemana ? "text-zinc-400" : "text-zinc-500"}`}>{ehHoje ? "hoje" : diaSemana(d.dia)}</span>
        </span>
        <span className={`${num} ${soSm}`}>{d.porConta.asaas ? brl(d.porConta.asaas) : "–"}</span>
        <span className={`${num} ${soSm}`}>{d.porConta.inter ? brl(d.porConta.inter) : "–"}</span>
        <span className={`${num} ${soSm}`}>{d.porConta.caixa ? brl(d.porConta.caixa) : "–"}</span>
        <span className={`${num} ${vazio ? "" : "text-zinc-900"}`}>{d.entrou ? brl(d.entrou) : "–"}</span>
        <span className={num}>{d.saiu ? brl(d.saiu) : "–"}</span>
        <span className={`${num} font-bold ${d.movimento < 0 ? "text-red-600" : ""}`}>{d.movimento ? brl(d.movimento) : "–"}</span>
        <span className={`${num} ${soSm} text-zinc-500`}>{d.mp ? brl(d.mp) : "–"}</span>
        <span className={`${num} ${soSm} text-[#4b3db0]`}>{d.checkins ? `${d.checkins} · ${brl(d.totalpass)}` : "–"}</span>
      </summary>

      <div className="grid gap-1 bg-zinc-50 px-4 pb-4 sm:px-5">
        {vazio ? <p className="py-2 text-sm text-zinc-500">Nada neste dia.</p> : null}
        {linhas.map((m) => {
          const cinza = m.natureza === "interna" || m.natureza === "ajuste";
          const fora = m.natureza === "retirada" || m.natureza === "aporte" || m.natureza === "pessoal";
          return (
            <Item
              key={m.id}
              cor={cinza ? "bg-zinc-300" : COR_CONTA[m.conta]}
              titulo={m.quem}
              sub={`${NOME_CONTA[m.conta]} · ${m.rotulo}${cinza ? " · entre contas, não soma" : fora ? " · fora do sobrou" : ""}`}
              valor={m.valor}
              apagado={cinza}
            />
          );
        })}
        {taxas ? <Item cor="bg-green-600" titulo="Taxas do Asaas" sub="cobrança, mensagem e antecipação" valor={taxas} /> : null}
        {d.lancamentos.map((l) => (
          <Item
            key={l.id}
            cor="bg-black"
            titulo={l.descricao}
            sub={`À mão · ${l.contaId && l.forma === "pix" ? "Pix" : NOME_FORMA[l.forma]}${l.contaId ? " · conta do mês" : ""}${l.encomendaId ? " · encomenda" : ""}`}
            valor={l.tipo === "saida" ? -l.valor : l.valor}
            acao={
              <BotaoAcao acao={apagarLancamentoAction.bind(null, l.id, mes)} confirmar={`Apagar "${l.descricao}" (${brl(l.valor)})?`} className="!h-10 !w-10 !px-0 text-zinc-400">
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Apagar {l.descricao}</span>
              </BotaoAcao>
            }
          />
        ))}
        {d.checkins ? (
          <Item cor="bg-[#6250d6]" titulo={`${d.checkins} check-in${d.checkins > 1 ? "s" : ""} TotalPass`} sub="previsto, não é caixa" valor={d.totalpass} previsto />
        ) : null}
        <Link href={`/admin/caixa?mes=${mes}&dia=${d.dia}#lancar`} className="mt-1 text-sm font-semibold text-zinc-600 underline">
          Lançar algo em {dataCurta(d.dia)}
        </Link>
      </div>
    </details>
  );
}

function Item({
  cor,
  titulo,
  sub,
  valor,
  acao,
  previsto,
  apagado,
}: {
  cor: string;
  titulo: string;
  sub: string;
  valor: number;
  acao?: React.ReactNode;
  previsto?: boolean;
  apagado?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 border-b border-zinc-200/70 py-2 last:border-0 ${apagado ? "text-zinc-400" : ""}`}>
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${cor}`} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{titulo}</p>
        <p className="truncate text-xs text-zinc-500">{sub}</p>
      </div>
      <span className={`shrink-0 font-heading tabular-nums ${previsto ? "text-[#4b3db0]" : valor < 0 && !apagado ? "text-red-600" : ""}`}>{brl(valor)}</span>
      {acao ? <div className="shrink-0">{acao}</div> : null}
    </div>
  );
}

function Placar({ rotulo, valor, sub, destaque }: { rotulo: string; valor: number; sub: string; destaque?: boolean }) {
  return (
    <div className={`rounded-3xl p-3 sm:p-4 ${destaque ? "bg-black text-white" : "bg-white ring-1 ring-zinc-200"}`}>
      <p className={`text-sm font-semibold ${destaque ? "text-caicara-yellow" : "text-zinc-500"}`}>{rotulo}</p>
      <p className={`mt-1 whitespace-nowrap font-heading text-[clamp(0.95rem,4.6vw,1.875rem)] font-black tabular-nums ${valor < 0 ? "text-red-500" : ""}`}>{brl(valor)}</p>
      <p className={`mt-1 hidden text-xs sm:block ${destaque ? "text-zinc-400" : "text-zinc-500"}`}>{sub}</p>
    </div>
  );
}

function Opcao({ nome, valor, padrao, children }: { nome: string; valor: string; padrao?: boolean; children: React.ReactNode }) {
  return (
    <label className="flex h-14 cursor-pointer items-center justify-center rounded-2xl font-heading text-xl font-black uppercase ring-1 ring-zinc-300 has-[:checked]:bg-black has-[:checked]:text-white has-[:checked]:ring-black has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2">
      <input type="radio" name={nome} value={valor} defaultChecked={padrao} className="sr-only" />
      {children}
    </label>
  );
}
