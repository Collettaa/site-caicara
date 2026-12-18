import { NextResponse } from "next/server";
import {
  FORMAS,
  type Forma,
  GRUPOS,
  type Grupo,
  salvarConta,
  apagarLancamento,
  dataValida,
  hojeSP,
  lancar,
  lerCaixa,
  pagarConta,
  textoLimpo,
  valorValido,
} from "@/lib/caixa";
import { gravarDeposito } from "@/lib/financeiro/fechamento";
import { fechamentoDoMes } from "@/lib/financeiro/fechamento-mes";
import { mercadoPagoDoMes } from "@/lib/financeiro/mercadopago";
import { importarExtratoInter } from "@/lib/financeiro/inter";
import { esquecerBalanco } from "@/lib/financeiro/balanco";
import { livroContasDoMes } from "@/lib/financeiro/livro-contas-mes";
import { contasComBanco, previsaoComBanco } from "@/lib/caixa-livro";
import { CATEGORIAS_ESCOLHA, type Categoria, gravarRegra } from "@/lib/financeiro/movimentos";
import { chaveValida } from "@/lib/pendencias";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Sessões do Claude lançam no Caixa e leem o fechamento. Mesma chave das pendências (x-chave).
// Mesmas regras da tela: conta só vira saída quando paga (3), TotalPass só pelo depósito (2),
// atrasada calculada na hora (5), data retroativa aceita (6).
const negado = () => NextResponse.json({ error: "Chave inválida." }, { status: 401 });
const erro = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });
const mesValido = (v: unknown) => (typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v) ? v : null);

/** GET ?mes=AAAA-MM → fechamento do mês (diagnóstico) + lançamentos do Caixa + contas do mês. */
export async function GET(request: Request) {
  if (!chaveValida(request.headers.get("x-chave"))) return negado();
  const url = new URL(request.url);
  const mes = mesValido(url.searchParams.get("mes")) ?? hojeSP().slice(0, 7);
  const caixa = await lerCaixa();
  const lancamentos = caixa.lancamentos.filter((l) => l.data.startsWith(mes)).sort((a, b) => a.data.localeCompare(b.data));
  const livroMes = await livroContasDoMes(mes).catch(() => null);
  const { itens: contasMes } = await contasComBanco(caixa, mes, hojeSP(), livroMes?.livro ?? null);
  const previsao = livroMes && hojeSP().startsWith(mes) ? previsaoComBanco(hojeSP(), livroMes.livro, livroMes.fechamento, contasMes) : null;
  const contas = contasMes.map((c) => ({
    id: c.conta.id,
    nome: c.conta.nome,
    valor: c.conta.valor,
    vence: c.vence,
    situacao: c.situacao,
    pago: c.pago,
    pagoNoBanco: c.banco?.itens,
    semExtrato: c.semExtrato,
  }));
  let fechamento: unknown = null;
  let aviso: string | undefined;
  try {
    fechamento = (await fechamentoDoMes(mes, { recarregar: url.searchParams.has("recarregar") })).fechamento;
  } catch (e) {
    aviso = `Asaas não respondeu: ${(e as Error).message}`;
  }
  const mp = await mercadoPagoDoMes(mes).catch(() => null);
  const mercadoPago = mp && { saldoFinal: mp.saldoFinal, atualizadoEm: mp.atualizadoEm, entrou: mp.entrou, veioDoAsaas: mp.veioDoAsaas, recebido: mp.recebido, saiu: mp.saiu, saiuSemNome: mp.saiuSemNome };
  // ?livro=1: livro de todas as contas (sem duplicar) + conferência pelo saldo dos bancos
  let livro = null;
  if (url.searchParams.has("livro")) {
    const l = (livroMes ?? (await livroContasDoMes(mes))).livro;
    livro = { box: l.box, tudo: l.tudo, internas: l.internas, contas: l.contas, checagens: l.checagens, movimentos: url.searchParams.get("livro") === "tudo" ? l.movimentos : undefined };
  }
  return NextResponse.json({ mes, fechamento, aviso, lancamentos, contas, previsao, mercadoPago, livro });
}

/**
 * { "acao": "lancar", "tipo": "entrada"|"saida", "data", "valor", "descricao", "forma"? }
 * { "acao": "apagar", "id" }
 * { "acao": "pagar_conta", "contaId", "mes", "data", "valor"?, "forma"? }
 * { "acao": "deposito_totalpass", "data", "valor" }   (mês = mês em que caiu)
 * { "acao": "regra", "contem", "categoria", "conta"? } (sempre que for X → categoria; conta "mp" = só no Mercado Pago)
 * { "acao": "importar_inter", "csv" }                 (extrato do Inter em CSV; não duplica)
 * { "acao": "conta", "id"?, "nome", "valor", "dia", "grupo", "desde", "pagaPor"?, "varia"?, "obs"? }
 *                                                     (cadastra ou edita conta do mês; sem id = nova)
 */
export async function POST(request: Request) {
  if (!chaveValida(request.headers.get("x-chave"))) return negado();
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const forma: Forma = (FORMAS as string[]).includes(String(b?.forma)) ? (b!.forma as Forma) : "pix";

  switch (b?.acao) {
    case "lancar": {
      const data = dataValida(b.data);
      const valor = valorValido(b.valor);
      const tipo = b.tipo === "saida" ? "saida" : b.tipo === "entrada" ? "entrada" : null;
      const descricao = textoLimpo(b.descricao);
      if (!data || !valor || !tipo || descricao.length < 2) return erro("Falta tipo, data, valor ou descrição.");
      return NextResponse.json(await lancar({ data, valor, tipo, forma, descricao }), { status: 201 });
    }
    case "apagar": {
      const id = String(b.id ?? "");
      const existe = (await lerCaixa()).lancamentos.some((l) => l.id === id);
      if (!existe) return NextResponse.json({ error: "Lançamento não encontrado." }, { status: 404 });
      await apagarLancamento(id);
      return NextResponse.json({ ok: true });
    }
    case "pagar_conta": {
      const mes = mesValido(b.mes);
      const data = dataValida(b.data);
      const caixa = await lerCaixa();
      const conta = caixa.contas.find((c) => c.id === b.contaId);
      if (!mes || !data || !conta) return erro("Falta conta, mês ou data.");
      if (caixa.lancamentos.some((l) => l.contaId === conta.id && l.mesConta === mes)) return erro("Essa conta já está paga nesse mês.");
      await pagarConta(conta.id, mes, data, valorValido(b.valor) ?? conta.valor, forma);
      return NextResponse.json({ ok: true }, { status: 201 });
    }
    case "conta": {
      const nome = textoLimpo(b.nome, 80);
      const valor = valorValido(b.valor);
      const dia = Math.trunc(Number(b.dia));
      const desde = mesValido(b.desde);
      const grupo = (GRUPOS as string[]).includes(String(b.grupo)) ? (b.grupo as Grupo) : null;
      if (nome.length < 2 || !valor || !(dia >= 1 && dia <= 31) || !desde || !grupo) return erro("Falta nome, valor, dia (1-31), grupo ou desde (AAAA-MM).");
      const id = b.id ? String(b.id) : null;
      if (id && !(await lerCaixa()).contas.some((c) => c.id === id)) return NextResponse.json({ error: "Conta não encontrada." }, { status: 404 });
      const c = await salvarConta(id, {
        nome,
        valor,
        dia,
        grupo,
        desde,
        obs: textoLimpo(b.obs) || undefined,
        pagaPor: textoLimpo(b.pagaPor, 120).toLowerCase() || undefined,
        varia: b.varia === true || undefined,
      });
      return NextResponse.json(c, { status: id ? 200 : 201 });
    }
    case "importar_inter": {
      try {
        const r = await importarExtratoInter(String(b.csv ?? ""));
        await esquecerBalanco();
        return NextResponse.json(r, { status: 201 });
      } catch (e) {
        return erro(e instanceof Error ? e.message : "Extrato inválido.");
      }
    }
    case "deposito_totalpass": {
      const data = dataValida(b.data);
      const valor = valorValido(b.valor);
      if (!data || !valor) return erro("Falta data ou valor.");
      await gravarDeposito(data.slice(0, 7), valor, data);
      return NextResponse.json({ ok: true }, { status: 201 });
    }
    case "regra": {
      const contem = textoLimpo(b.contem, 80);
      const categoria = String(b.categoria) as Categoria;
      if (contem.length < 3 || !CATEGORIAS_ESCOLHA.includes(categoria)) return erro(`contem (3+ letras) e categoria: ${CATEGORIAS_ESCOLHA.join(", ")}.`);
      // conta "mp": só no Mercado Pago (conta mista) — marca a saída como do box
      await gravarRegra(contem, categoria, b.conta === "mp" ? "mp" : undefined);
      await esquecerBalanco();
      return NextResponse.json({ ok: true }, { status: 201 });
    }
  }
  return erro("acao: lancar, apagar, pagar_conta, conta, deposito_totalpass, importar_inter ou regra.");
}
