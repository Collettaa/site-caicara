import { NOME_FORMA, FORMAS } from "@/lib/caixa";
import type { Fechamento } from "@/lib/financeiro/fechamento";
import { CATEGORIAS_ESCOLHA, NOME_CATEGORIA, type Saida } from "@/lib/financeiro/movimentos";
import { botaoClaro, botaoPreto, brl, campo, dataCurta, nomeMes } from "../ui";
import { categorizarAction, depositoTotalPassAction, importarInterAction } from "./actions";

// Topo do Financeiro: o mês inteiro numa tela — o que entrou de cada fonte, as taxas e o que vai cair.
export function FechamentoMes({
  f,
  msg,
  cat,
  interAte,
  interMsg,
  deVerdade,
}: {
  f: Fechamento;
  msg?: string;
  cat?: string;
  interAte?: string | null;
  interMsg?: string;
  /** Livro de todas as contas: o quanto o saldo dos bancos do box mudou e o que foi para o Gabriel. */
  deVerdade?: { valor: number; paraVoce: number } | null;
}) {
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
      nota: tp.deposito ? `caiu ${dataCurta(tp.deposito.data)}${tp.deposito.em === "inter" ? " · extrato do Inter" : ""}` : "falta o extrato do Inter",
    },
    ...(f.inter?.wellhub ? [{ rotulo: "Wellhub (Gympass) no Inter", valor: f.inter.wellhub }] : []),
    ...(f.inter ? [{ rotulo: "Pix recebido no Inter", valor: f.inter.recebido, nota: `${f.inter.recebidos.length} Pix` }] : []),
  ];

  return (
    <section id="fechamento" className="mt-6 scroll-mt-24 rounded-3xl bg-white p-5 ring-1 ring-zinc-200 sm:p-6">
      <h2 className="font-heading text-2xl font-black uppercase">Resumo de {nomeMes(f.mes)}</h2>
      <p className="mt-1 text-sm text-zinc-500">
        Dinheiro que entrou e saiu de verdade (Asaas, Inter e Caixa). Check-in da TotalPass não entra: vira dinheiro no dia 20 do mês
        seguinte. Mercado Pago é conta mista e fica no Balanço. {f.inter ? "" : "Inter sem extrato deste mês: suba o CSV abaixo."}
      </p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Bloco rotulo="Entrou" valor={f.entrou} cor="bg-caicara-yellow" />
        <Bloco rotulo="Saiu" valor={-(f.saiu + f.taxas)} cor="bg-zinc-100" />
        <Bloco rotulo="Ficou" valor={f.resultado} cor={f.resultado < 0 ? "bg-red-700 text-white" : "bg-zinc-900 text-white"} />
      </div>
      <p className="mt-1 text-xs text-zinc-500">O Ficou já desconta o seu salário fixo de R$ 1.500.</p>
      {deVerdade ? (
        <p className="mt-2 rounded-2xl bg-zinc-100 p-3 text-sm">
          <strong>Sobrou de verdade: {brl(deVerdade.valor)}</strong> — o quanto o saldo do Asaas + Inter + Caixa mudou no mês (bate com os bancos).
          {deVerdade.paraVoce > 0 ? ` Foram ${brl(deVerdade.paraVoce)} para a sua conta e cartão, parte do box e parte sua.` : ""}
        </p>
      ) : null}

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

      <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.12em] text-zinc-500">Saiu por categoria</h3>
      <div className="mt-2 divide-y divide-zinc-100">
        {f.saidas.map((b) => (
          <details key={b.categoria} className="py-2">
            <summary className="flex cursor-pointer justify-between gap-2">
              <span>
                {b.nome} <span className="text-xs text-zinc-500">({b.itens.length})</span>
              </span>
              <span className="font-semibold tabular-nums text-red-700">− {brl(b.valor)}</span>
            </summary>
            <Itens itens={b.itens} />
          </details>
        ))}
        <div className="flex justify-between py-2">
          <span>Taxas do Asaas e antecipação</span>
          <span className="font-semibold tabular-nums text-red-700">− {brl(f.taxas)}</span>
        </div>
      </div>

      {f.semCategoria.length ? (
        <div className="mt-4 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
          <p className="text-sm font-bold">Sem categoria ({f.semCategoria.length}): conta como saída do box até você dizer o que é</p>
          <p className="text-xs text-zinc-600">Escolha uma vez: vale para todos os próximos com o mesmo nome.</p>
          {cat === "ok" ? <p className="mt-1 text-sm font-semibold text-green-700">Guardado.</p> : null}
          {cat === "erro" ? <p className="mt-1 text-sm font-semibold text-red-700">Escolha uma categoria.</p> : null}
          <ul className="mt-2 grid gap-2">
            {semRepetir(f.semCategoria).map((s) => (
              <li key={s.contraparte}>
                <form action={categorizarAction} className="grid grid-cols-[1fr_auto] items-center gap-2">
                  <input type="hidden" name="mes" value={f.mes} />
                  <input type="hidden" name="quem" value={s.contraparte} />
                  <span className="col-span-2 min-w-0 truncate text-sm">
                    {s.contraparte} <span className="text-zinc-500">· {brl(s.valor)}{s.vezes > 1 ? ` em ${s.vezes}×` : ` em ${dataCurta(s.data)}`}</span>
                  </span>
                  <select name="categoria" defaultValue="" className={`${campo} h-12 text-base`} aria-label={`Categoria de ${s.contraparte}`}>
                    <option value="" disabled>
                      O que é?
                    </option>
                    {CATEGORIAS_ESCOLHA.map((c) => (
                      <option key={c} value={c}>
                        {NOME_CATEGORIA[c]}
                      </option>
                    ))}
                  </select>
                  <button className={`${botaoPreto} h-12`}>Ok</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {f.fora.length ? (
        <>
          <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.12em] text-zinc-500">Saiu, mas não é despesa do box</h3>
          <div className="mt-2 divide-y divide-zinc-100">
            {f.fora.map((b) => (
              <details key={b.categoria} className="py-2">
                <summary className="flex cursor-pointer justify-between gap-2 text-zinc-600">
                  <span>
                    {b.nome} <span className="text-xs">({b.itens.length})</span>
                  </span>
                  <span className="tabular-nums">{brl(b.valor)}</span>
                </summary>
                <Itens itens={b.itens} />
              </details>
            ))}
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            O que foi para a sua conta paga conta do box por lá: vai aparecer quando o Mercado Pago estiver ligado. Seu salário entra fixo
            acima (R$ 1.500).
          </p>
        </>
      ) : null}

      <form action={importarInterAction} className="mt-4 rounded-2xl bg-zinc-50 p-4">
        <input type="hidden" name="mes" value={f.mes} />
        <p className="text-sm font-bold">Extrato do Inter</p>
        <p className="text-xs text-zinc-600">
          {interAte ? `Importado até ${dataCurta(interAte)}. ` : ""}No Internet Banking: Extrato → período → Exportar CSV. Subir de novo o mesmo período
          não duplica.
        </p>
        <input type="file" name="extrato" accept=".csv,text/csv" className="mt-2 block w-full text-sm" />
        <button className={`${botaoPreto} mt-2 w-full`}>Importar extrato do Inter</button>
        {interMsg?.startsWith("ok-") ? <p className="mt-2 text-sm font-semibold text-green-700">Importado: {interMsg.slice(3)} lançamentos novos.</p> : null}
        {interMsg === "erro" ? <p className="mt-2 text-sm font-semibold text-red-700">Esse arquivo não é o extrato CSV do Inter.</p> : null}
        {interMsg === "vazio" ? <p className="mt-2 text-sm font-semibold text-red-700">Escolha o arquivo antes.</p> : null}
      </form>

      <a href={`/admin/financeiro.csv?mes=${f.mes}&tipo=fechamento`} className={`${botaoClaro} mt-4 w-full`}>
        CSV do fechamento
      </a>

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

function Itens({ itens }: { itens: Saida[] }) {
  return (
    <ul className="mt-1 grid gap-1 pl-2 text-sm text-zinc-600">
      {itens.map((s, n) => (
        <li key={n} className="flex justify-between gap-2">
          <span className="min-w-0 truncate">
            {dataCurta(s.data)} · {s.contraparte}
            {s.conta === "caixa" && s.categoria !== "salario" ? " · Caixa" : s.conta === "inter" ? " · Inter" : ""}
          </span>
          <span className="shrink-0 tabular-nums">{brl(s.valor)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Mesmo nome junto: escolher uma vez resolve todos. */
function semRepetir(itens: Saida[]) {
  const m = new Map<string, Saida & { vezes: number }>();
  for (const s of itens) {
    const a = m.get(s.contraparte);
    if (a) {
      a.valor = Math.round((a.valor + s.valor) * 100) / 100;
      a.vezes += 1;
    } else m.set(s.contraparte, { ...s, vezes: 1 });
  }
  return [...m.values()].sort((a, b) => b.valor - a.valor);
}

function Bloco({ rotulo, valor, cor }: { rotulo: string; valor: number; cor: string }) {
  return (
    <div className={`rounded-2xl p-3 ${cor}`}>
      <p className="text-xs font-bold uppercase">{rotulo}</p>
      <p className="mt-1 font-heading text-xl font-black leading-tight tabular-nums sm:text-3xl">{brl(valor)}</p>
    </div>
  );
}
