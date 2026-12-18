import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { exigirAdmin } from "@/lib/admin-auth";
import { financeiroAtivo, financeiroDoMes, hojeSP } from "@/lib/financeiro/asaas";
import { balancoBox } from "@/lib/financeiro/balanco";
import { mesesMP } from "@/lib/financeiro/mercadopago";
import { lerInter } from "@/lib/financeiro/inter";
import { BarrasCategoria, BarrasMes, Legenda, rotuloMes } from "./BarrasMes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Balanço" };

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const quando = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)} ${iso.slice(11, 16)}`;

export default async function BalancoPage() {
  await exigirAdmin();
  if (!financeiroAtivo()) return <p className="p-6">Chave do Asaas não configurada no servidor.</p>;
  const atual = hojeSP().slice(0, 7);
  const [{ meses, falhou }, mp, inter, saldoAsaas] = await Promise.all([
    balancoBox(),
    mesesMP(),
    lerInter(),
    financeiroDoMes(atual).then((d) => d.saldo).catch(() => null),
  ]);
  const esteMes = meses.find((m) => m.mes === atual);
  const ultimoMP = mp.at(-1);
  const mpPorMes = new Map(mp.map((m) => [m.mes, m]));
  const totalEntrou = meses.reduce((t, m) => t + m.entrou, 0);
  const totalFicou = meses.reduce((t, m) => t + m.resultado, 0);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <Link href="/admin/financeiro" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold underline">
        <ChevronLeft size={16} /> Financeiro
      </Link>
      <h1 className="font-heading text-3xl font-black uppercase">Balanço</h1>
      <p className="mt-1 text-sm text-zinc-600">Atualiza sozinho: Asaas a cada 5 min, Mercado Pago todo dia às 6h.</p>

      <h2 className="mt-6 text-sm font-bold uppercase text-zinc-500">Saldo agora</h2>
      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Cartao rotulo="Asaas (box)" valor={saldoAsaas === null ? "não respondeu" : brl(saldoAsaas)} />
        <Cartao
          rotulo="Mercado Pago (sua conta)"
          valor={ultimoMP?.saldoFinal == null ? "sem dados" : brl(ultimoMP.saldoFinal)}
          sub={ultimoMP ? `atualizado ${quando(ultimoMP.atualizadoEm)}` : "robô ainda não rodou"}
        />
        <Cartao
          rotulo="Inter PJ (box)"
          valor={inter.saldo == null ? "sem extrato" : brl(inter.saldo)}
          sub={inter.ate ? `pelo extrato até ${inter.ate.slice(8, 10)}/${inter.ate.slice(5, 7)}` : "suba o CSV no Financeiro"}
        />
      </div>

      <section className="mt-8 rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
        <h2 className="font-heading text-2xl font-black uppercase">Box: entrou × saiu</h2>
        <p className="mb-3 text-sm text-zinc-600">
          Asaas + Inter + Caixa + salário fixo de R$ 1.500. Dinheiro que foi para a sua conta não conta como saída. TotalPass só quando o
          depósito é lançado.
        </p>
        <Legenda />
        <BarrasMes meses={meses} titulo="Box por mês: entrou e saiu" />
        <table className="mt-4 w-full text-sm">
          <thead className="text-left text-zinc-500">
            <tr>
              <th className="py-1">Mês</th>
              <th className="text-right">Entrou</th>
              <th className="text-right">Saiu</th>
              <th className="text-right">Ficou</th>
              <th className="text-right">Foi p/ você</th>
            </tr>
          </thead>
          <tbody>
            {[...meses].reverse().map((m) => (
              <tr key={m.mes} className="border-t border-zinc-100">
                <td className="py-1.5">
                  <Link href={`/admin/financeiro?mes=${m.mes}`} className="underline">
                    {rotuloMes(m.mes, true)}
                  </Link>
                </td>
                <td className="text-right">{brl(m.entrou)}</td>
                <td className="text-right">{brl(m.saiu + m.taxas)}</td>
                <td className={`text-right font-bold ${m.resultado < 0 ? "text-red-700" : ""}`}>{brl(m.resultado)}</td>
                <td className="text-right text-zinc-500">{brl(m.fora)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-zinc-300 font-bold">
              <td className="py-1.5">Total</td>
              <td className="text-right">{brl(totalEntrou)}</td>
              <td />
              <td className="text-right">{brl(totalFicou)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
        {falhou.length ? <p className="mt-2 text-sm text-red-700">O Asaas não respondeu para: {falhou.join(", ")}. Abra de novo daqui a pouco.</p> : null}
        <p className="mt-2 text-xs text-zinc-500">Saiu inclui as taxas do Asaas. O Asaas só tem histórico desde mai/2026.</p>
      </section>

      {esteMes && esteMes.porCategoria.length ? (
        <section className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
          <h2 className="mb-3 font-heading text-2xl font-black uppercase">Para onde foi ({rotuloMes(atual, true)})</h2>
          <BarrasCategoria itens={[...esteMes.porCategoria].sort((a, b) => b.valor - a.valor)} />
        </section>
      ) : null}

      <section className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-zinc-200">
        <h2 className="font-heading text-2xl font-black uppercase">Mercado Pago (conta mista)</h2>
        <p className="mb-3 text-sm text-zinc-600">
          Sua conta: mistura box e pessoal, por isso fica fora do resultado do box. O MP não informa para quem foi cada Pix enviado.
        </p>
        {mp.length ? (
          <>
            <Legenda />
            <BarrasMes meses={mp} titulo="Mercado Pago por mês: entrou e saiu" />
            <table className="mt-4 w-full text-sm">
              <thead className="text-left text-zinc-500">
                <tr>
                  <th className="py-1">Mês</th>
                  <th className="text-right">Entrou</th>
                  <th className="text-right">Veio do Asaas</th>
                  <th className="text-right">Saiu</th>
                  <th className="text-right">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {[...mp].reverse().slice(0, 12).map((m) => {
                  const box = meses.find((b) => b.mes === m.mes);
                  const naoBate = box && box.gabrielAsaas !== undefined && Math.abs(box.gabrielAsaas - m.veioDoAsaas) > 1;
                  return (
                    <tr key={m.mes} className="border-t border-zinc-100">
                      <td className="py-1.5">{rotuloMes(m.mes, true)}</td>
                      <td className="text-right">{brl(m.entrou)}</td>
                      <td className="text-right" title={naoBate ? `Saiu do Asaas para você: ${brl(box.gabrielAsaas)}` : undefined}>
                        {brl(m.veioDoAsaas)}
                        {naoBate ? " *" : ""}
                      </td>
                      <td className="text-right">{brl(m.saiu)}</td>
                      <td className="text-right">{m.saldoFinal == null ? "—" : brl(m.saldoFinal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-zinc-500">
              * Não bate com o que saiu do Asaas para você no mês: parte foi para outra conta sua ou caiu no mês seguinte. Gráfico com{" "}
              {mp.length} meses (desde {rotuloMes(mp[0].mes, true)}); tabela com os últimos 12.
              {mpPorMes.has(atual) ? "" : " Mês atual ainda sem dados."}
            </p>
          </>
        ) : (
          <p className="text-sm">O robô do Mercado Pago ainda não gravou nenhum mês.</p>
        )}
      </section>
    </main>
  );
}

function Cartao({ rotulo, valor, sub }: { rotulo: string; valor: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200">
      <p className="text-sm text-zinc-500">{rotulo}</p>
      <p className="mt-1 text-2xl font-black">{valor}</p>
      {sub ? <p className="mt-1 text-xs text-zinc-500">{sub}</p> : null}
    </div>
  );
}
