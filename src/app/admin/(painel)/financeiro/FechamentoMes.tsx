import { NOME_FORMA, FORMAS } from "@/lib/caixa";
import type { Fechamento } from "@/lib/financeiro/fechamento";
import { botaoClaro, botaoPreto, brl, campo, dataCurta, nomeMes } from "../ui";
import { depositoTotalPassAction } from "./actions";

// Topo do Financeiro: o mês inteiro numa tela — o que entrou de cada fonte, as taxas e o que vai cair.
export function FechamentoMes({ f, msg }: { f: Fechamento; msg?: string }) {
  const tp = f.totalpass;
  const balcaoTotal = FORMAS.reduce((t, k) => t + f.balcao[k], 0);
  const linhas: { rotulo: string; valor: number | null; nota?: string }[] = [
    { rotulo: "Asaas (Pix, cartão, boleto, maquininha)", valor: f.asaas?.pago ?? null, nota: f.asaas ? undefined : "Asaas fora do ar agora" },
    ...FORMAS.filter((k) => k !== "maquininha" || f.balcao.maquininha > 0).map((k) => ({
      rotulo: `${NOME_FORMA[k]} (lançado no Caixa)`,
      valor: f.balcao[k],
    })),
    {
      rotulo: `TotalPass: depósito de ${nomeMes(tp.referente).split(" ")[0]}`,
      valor: tp.deposito?.valor ?? null,
      nota: tp.deposito ? `caiu ${dataCurta(tp.deposito.data)}` : "falta digitar",
    },
  ];

  return (
    <section id="fechamento" className="mt-6 scroll-mt-24 rounded-3xl bg-white p-5 ring-1 ring-zinc-200 sm:p-6">
      <h2 className="font-heading text-2xl font-black uppercase">Resumo de {nomeMes(f.mes)}</h2>
      <p className="mt-1 text-sm text-zinc-500">Dinheiro que entrou de verdade. Check-in da TotalPass não entra aqui: vira dinheiro no dia 20 do mês seguinte.</p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Bloco rotulo="Entrou" valor={f.entrou} cor="bg-caicara-yellow" />
        <Bloco rotulo="Taxas" valor={-f.taxas} cor="bg-zinc-100" />
        <Bloco rotulo="Ficou" valor={f.liquido} cor="bg-zinc-900 text-white" />
      </div>

      <table className="mt-4 w-full text-sm sm:text-base">
        <tbody>
          {linhas.map((l) => (
            <tr key={l.rotulo} className="border-t border-zinc-100">
              <td className="py-2 pr-2">
                {l.rotulo}
                {l.nota ? <span className="ml-1 text-xs text-zinc-500">· {l.nota}</span> : null}
              </td>
              <td className="py-2 text-right font-semibold tabular-nums">{l.valor === null ? "—" : brl(l.valor)}</td>
            </tr>
          ))}
          <tr className="border-t border-zinc-200">
            <td className="py-2 pr-2 text-zinc-600">Taxas do Asaas</td>
            <td className="py-2 text-right tabular-nums text-red-700">{f.asaas ? `− ${brl(f.asaas.taxas)}` : "—"}</td>
          </tr>
          {f.asaas?.antecipacao ? (
            <tr className="border-t border-zinc-100">
              <td className="py-2 pr-2 text-zinc-600">Taxa de antecipação</td>
              <td className="py-2 text-right tabular-nums text-red-700">− {brl(f.asaas.antecipacao)}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      {balcaoTotal === 0 ? (
        <p className="mt-2 text-xs text-zinc-500">Nada lançado no Caixa neste mês (dinheiro, Pix no banco). Lance na aba Caixa para entrar aqui.</p>
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-zinc-50 p-4">
          <p className="text-sm font-bold">Conferência da TotalPass</p>
          <p className="mt-1 text-sm text-zinc-600">
            Check-ins de {nomeMes(tp.referente)}: previsto <strong>{brl(tp.previstoReferente)}</strong>
          </p>
          {tp.deposito ? (
            <p className={`mt-1 text-sm font-semibold ${Math.abs(tp.diferenca ?? 0) < 1 ? "text-green-700" : "text-red-700"}`}>
              Caiu {brl(tp.deposito.valor)} em {dataCurta(tp.deposito.data)} ·{" "}
              {Math.abs(tp.diferenca ?? 0) < 1 ? "bateu" : `diferença ${brl(tp.diferenca ?? 0)}`}
            </p>
          ) : (
            <p className="mt-1 text-sm text-zinc-600">Depósito do dia 20 ainda não digitado.</p>
          )}
          <form action={depositoTotalPassAction} className="mt-3 grid grid-cols-[1fr_auto] gap-2">
            <input type="hidden" name="mes" value={f.mes} />
            <input name="valor" inputMode="decimal" placeholder="Quanto caiu (R$)" defaultValue={tp.deposito ? String(tp.deposito.valor).replace(".", ",") : ""} className={campo} />
            <input type="date" name="data" defaultValue={tp.deposito?.data ?? `${f.mes}-20`} className={`${campo} w-40`} />
            <button className={`${botaoPreto} col-span-2`}>{tp.deposito ? "Corrigir depósito" : "Salvar depósito"}</button>
            {tp.deposito ? (
              <button name="apagar" value="1" className={`${botaoClaro} col-span-2`}>
                Apagar depósito
              </button>
            ) : null}
          </form>
          {msg === "erro" ? <p className="mt-2 text-sm font-semibold text-red-700">Valor inválido ou data fora deste mês.</p> : null}
          {msg === "ok" ? <p className="mt-2 text-sm font-semibold text-green-700">Depósito salvo.</p> : null}
        </div>
        <div className="rounded-2xl bg-zinc-50 p-4">
          <p className="text-sm font-bold">Vai cair (não é caixa ainda)</p>
          <p className="mt-1 text-sm text-zinc-600">
            TotalPass de {nomeMes(f.mes).split(" ")[0]}: {tp.checkinsDoMes} check-ins
          </p>
          <p className="mt-1 font-heading text-3xl font-black">{brl(tp.previstoDoMes)}</p>
          <p className="text-sm text-zinc-600">previsto para {dataCurta(tp.caiEm)}</p>
        </div>
      </div>
    </section>
  );
}

function Bloco({ rotulo, valor, cor }: { rotulo: string; valor: number; cor: string }) {
  return (
    <div className={`rounded-2xl p-3 ${cor}`}>
      <p className="text-xs font-bold uppercase">{rotulo}</p>
      <p className="mt-1 font-heading text-xl font-black leading-tight tabular-nums sm:text-3xl">{brl(valor)}</p>
    </div>
  );
}
