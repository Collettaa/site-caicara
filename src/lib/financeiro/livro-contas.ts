import type { Lancamento } from "@/lib/caixa";
import { type LinhaInter, tipoEntradaInter } from "@/lib/financeiro/inter";
import type { LinhaMP } from "@/lib/financeiro/mercadopago";
import { FORA_DO_RESULTADO, NOME_CATEGORIA, type Categoria, type Regra, categorizar, contraparte, semAcento } from "@/lib/financeiro/movimentos";
import type { Movimento } from "@/lib/financeiro/resumo";

// Livro de TODAS as contas do mês (Gabriel, 18/12/2026): Asaas, Inter, Mercado Pago e o que foi lançado
// à mão no Caixa, uma linha por movimento, sem duplicar.
//
// Sem duplicar = transferência entre contas não é entrada nem saída. Ela é casada com a perna do outro lado
// (mesmo valor, até 3 dias) e as duas viram "entre contas". O que não acha par fica marcado para conferir.
//
// Conferência de outra forma (a segunda): cada banco informa o saldo depois de cada movimento.
// Saldo do começo + tudo que o livro somou tem que dar o saldo do fim que o banco mostra, linha a linha.
// Se o livro esqueceu ou repetiu uma linha, o saldo não fecha e aparece aqui.

export type Conta = "asaas" | "inter" | "mp" | "caixa";
export const NOME_CONTA: Record<Conta, string> = { asaas: "Asaas", inter: "Inter", mp: "Mercado Pago", caixa: "Caixa (à mão)" };

/**
 * entrada/saida = dinheiro de fora / para fora; taxa = tarifa do banco;
 * interna = entre contas (casada); retirada = foi para o Gabriel e não achou par numa conta ligada;
 * aporte = Gabriel ou família cobrindo a conta; pessoal = gasto que não é do box; ajuste = reserva e
 * antecipação que se desfazem sozinhas.
 */
export type Natureza = "entrada" | "saida" | "taxa" | "interna" | "retirada" | "aporte" | "pessoal" | "ajuste";

export type Mov = {
  id: string;
  conta: Conta;
  data: string;
  /** + entrou na conta, − saiu. */
  valor: number;
  quem: string;
  natureza: Natureza;
  rotulo: string;
  /** Saldo da conta depois do movimento, quando o banco informa. */
  saldo: number | null;
  /** id da outra perna, quando é transferência casada. */
  par?: string;
  /** Saída do Mercado Pago (conta mista) que uma regra dele marcou como do box. */
  doBox?: boolean;
};

export type ResumoConta = {
  conta: Conta;
  linhas: number;
  entrou: number;
  saiu: number;
  saldoInicial: number | null;
  saldoFinal: number | null;
  /** null = o banco não informa saldo (Caixa à mão). */
  saldoBate: boolean | null;
  /** Linhas em que saldo anterior + valor ≠ saldo informado. */
  quebras: number;
};

export type Checagem = { ok: boolean; texto: string };

export type LivroContas = {
  mes: string;
  movimentos: Mov[];
  contas: ResumoConta[];
  /** Box = Asaas + Inter + Caixa. Mercado Pago é conta mista e fica no "tudo". */
  box: {
    entrou: number;
    saiu: number;
    ficou: number;
    retiradas: number;
    aportes: number;
    /** O quanto o saldo de Asaas + Inter + Caixa mudou no mês: o "sobrou" que bate com os bancos. */
    deVerdade: number;
    /** ficou − deVerdade: o que foi para a conta/cartão do Gabriel (líquido do que voltou e do que pagou do box). */
    paraVoce: number;
  };
  tudo: { entrou: number; saiu: number; ficou: number };
  internas: number;
  checagens: Checagem[];
};

const c = (v: number) => Math.round(v * 100) / 100 + 0; // + 0 tira o −0
const dias = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

const TAXA_ASAAS = new Set(["PAYMENT_FEE", "PAYMENT_MESSAGING_NOTIFICATION_FEE", "INSTANT_TEXT_MESSAGE_FEE", "PAYMENT_DUNNING_REQUEST_FEE", "RECEIVABLE_ANTICIPATION_FEE"]);

function natSaida(quem: string, regras: Regra[]): { natureza: Natureza; rotulo: string } {
  const cat = categorizar(quem, regras);
  if (cat === "interna") return { natureza: "interna", rotulo: NOME_CATEGORIA.interna };
  if (cat === "gabriel") return { natureza: "retirada", rotulo: NOME_CATEGORIA.gabriel };
  if (cat === "pessoal") return { natureza: "pessoal", rotulo: NOME_CATEGORIA.pessoal };
  return { natureza: "saida", rotulo: NOME_CATEGORIA[cat] };
}

export function movsAsaas(extrato: Movimento[], mes: string, regras: Regra[], nomePorPagamento: Record<string, string> = {}): Mov[] {
  // O Asaas devolve do mais novo para o mais antigo: o saldo só encadeia na ordem inversa.
  const doMes = extrato.filter((m) => m.date.startsWith(mes)).reverse();
  return doMes.map((m) => {
    const base = { id: `asaas:${m.id}`, conta: "asaas" as const, data: m.date, valor: c(m.value), saldo: m.balance ?? null };
    if (m.type === "PAYMENT_RECEIVED") {
      const quem = (m.paymentId && nomePorPagamento[m.paymentId]) || m.description || "Cobrança recebida";
      return { ...base, quem, natureza: "entrada", rotulo: "Cobrança recebida" };
    }
    if (m.type === "RECEIVABLE_ANTICIPATION_GROSS_CREDIT" || m.type === "RECEIVABLE_ANTICIPATION_DEBIT")
      return { ...base, quem: "Antecipação do cartão", natureza: "entrada", rotulo: m.value > 0 ? "Antecipação (crédito)" : "Antecipação (desconto da parcela)" };
    if (TAXA_ASAAS.has(m.type)) return { ...base, quem: "Asaas", natureza: "taxa", rotulo: "Taxa do Asaas" };
    if (m.value < 0) {
      const quem = contraparte(m.description);
      return { ...base, quem, ...natSaida(quem, regras) };
    }
    // Pix devolvido diminui a saída (no Resumo ele entra como estorno, negativo, em "Outras saídas")
    if (m.type === "PIX_TRANSACTION_DEBIT_REFUND") return { ...base, quem: m.description || "Pix devolvido", natureza: "saida", rotulo: "Pix devolvido (estorno)" };
    return { ...base, quem: m.description || m.type, natureza: "entrada", rotulo: "Outra entrada" };
  });
}

export function movsInter(linhas: LinhaInter[], mes: string, regras: Regra[]): Mov[] {
  return linhas
    .filter((l) => l.data.startsWith(mes))
    .map((l, i) => {
      const base = { id: `inter:${l.data}:${i}:${l.valor}`, conta: "inter" as const, data: l.data, valor: c(l.valor), quem: l.quem, saldo: l.saldo };
      if (l.valor < 0) return { ...base, ...natSaida(l.quem, regras) };
      const tipo = tipoEntradaInter(l.quem, regras);
      if (tipo === "interna") return { ...base, natureza: "interna", rotulo: "Veio de outra conta da empresa" };
      if (tipo === "aporte") return { ...base, natureza: "aporte", rotulo: "Dinheiro do Gabriel/família" };
      const rotulo = tipo === "totalpass" ? "Depósito TotalPass" : tipo === "wellhub" ? "Wellhub (Gympass)" : "Pix recebido";
      return { ...base, natureza: "entrada", rotulo };
    });
}

/** Categoria de uma saída do Mercado Pago pelas regras dele só do MP; null = conta mista (não é do box). */
function boxNoMP(quem: string, regras: Regra[]): Categoria | null {
  const t = semAcento(quem);
  for (const r of [...regras].reverse())
    if (r.conta === "mp" && r.contem && t.includes(semAcento(r.contem))) return FORA_DO_RESULTADO.has(r.categoria) || r.categoria === "sem" ? null : r.categoria;
  return null;
}

export function movsMP(linhas: LinhaMP[], regras: Regra[] = []): Mov[] {
  return linhas.map((l, i) => {
    const base = { id: `mp:${l.id || i}:${l.data}:${l.valor}`, conta: "mp" as const, data: l.data, valor: c(l.valor), saldo: null };
    const quem = l.nome ?? (l.valor < 0 ? "Pix enviado (o MP não diz para quem)" : "Mercado Pago");
    switch (l.tipo) {
      case "veio_asaas":
        return { ...base, quem, natureza: "interna", rotulo: "Veio do Asaas" };
      case "deposito":
        return { ...base, quem, natureza: "aporte", rotulo: "Dinheiro colocado na conta" };
      case "reserva":
        return { ...base, quem, natureza: "ajuste", rotulo: "Reservado pelo MP" };
      case "rendimento":
        return { ...base, quem, natureza: "entrada", rotulo: "Rendimento" };
      default: {
        const cat = l.valor < 0 && l.nome ? boxNoMP(l.nome, regras) : null;
        if (cat) return { ...base, quem, natureza: "saida", rotulo: `${NOME_CATEGORIA[cat]} (do box, pelo Mercado Pago)`, doBox: true };
        return { ...base, quem, natureza: l.valor < 0 ? "saida" : "entrada", rotulo: l.valor < 0 ? "Saída (conta mista)" : "Recebido (conta mista)" };
      }
    }
  });
}

export function movsCaixa(lancamentos: Pick<Lancamento, "id" | "data" | "tipo" | "forma" | "valor" | "descricao">[], mes: string): Mov[] {
  return lancamentos
    .filter((l) => l.data.startsWith(mes))
    .map((l) => ({
      id: `caixa:${l.id}`,
      conta: "caixa" as const,
      data: l.data,
      valor: c(l.tipo === "entrada" ? l.valor : -l.valor),
      quem: l.descricao || (l.tipo === "entrada" ? "Entrada no Caixa" : "Saída do Caixa"),
      natureza: l.tipo === "entrada" ? "entrada" : "saida",
      rotulo: `Lançado à mão (${l.forma})`,
      saldo: null,
    }));
}

/** Casa transferência entre contas: saída de uma com entrada de mesmo valor em outra, até 3 dias depois. */
export function casarTransferencias(movs: Mov[]): void {
  const podeSair = (m: Mov) => m.valor < 0 && (m.natureza === "interna" || m.natureza === "retirada" || (m.conta === "mp" && m.natureza === "saida" && !m.doBox));
  const podeEntrar = (saida: Mov, m: Mov) => {
    if (m.valor <= 0 || m.par || m.conta === saida.conta || m.conta === "caixa") return false;
    if (m.natureza === "interna" || m.natureza === "aporte") return true;
    // Pix do Inter para o Gabriel que caiu no Mercado Pago (o MP só mostra o banco de origem)
    return saida.conta === "inter" && m.conta === "mp" && semAcento(m.quem).includes("inter");
  };
  const saidas = movs.filter(podeSair).sort((a, b) => a.data.localeCompare(b.data));
  for (const s of saidas) {
    const alvo = movs.find((m) => podeEntrar(s, m) && Math.abs(m.valor + s.valor) < 0.005 && dias(s.data, m.data) >= -1 && dias(s.data, m.data) <= 3);
    if (!alvo) continue;
    s.par = alvo.id;
    alvo.par = s.id;
    s.natureza = "interna";
    alvo.natureza = "interna";
  }
}

/** Saldo anterior + valor = saldo informado, linha a linha. */
function resumoConta(conta: Conta, movs: Mov[], saldoInicialDado?: number | null, saldoFinalDado?: number | null): ResumoConta {
  const daConta = movs.filter((m) => m.conta === conta);
  const entrou = c(daConta.filter((m) => m.valor > 0).reduce((t, m) => t + m.valor, 0));
  const saiu = c(-daConta.filter((m) => m.valor < 0).reduce((t, m) => t + m.valor, 0));
  if (conta === "caixa") return { conta, linhas: daConta.length, entrou, saiu, saldoInicial: null, saldoFinal: null, saldoBate: null, quebras: 0 };

  let quebras = 0;
  const comSaldo = daConta.filter((m) => m.saldo !== null);
  for (let i = 1; i < comSaldo.length; i++) if (Math.abs(comSaldo[i - 1].saldo! + comSaldo[i].valor - comSaldo[i].saldo!) > 0.01) quebras++;
  const primeiro = comSaldo[0];
  const saldoInicial = saldoInicialDado !== undefined ? saldoInicialDado : primeiro ? c(primeiro.saldo! - primeiro.valor) : null;
  const saldoFinal = saldoFinalDado !== undefined ? saldoFinalDado : comSaldo.length ? comSaldo.at(-1)!.saldo : null;
  const saldoBate =
    !daConta.length ? null : saldoInicial === null || saldoFinal === null ? false : Math.abs(saldoInicial + entrou - saiu - saldoFinal) < 0.02 && quebras === 0;
  return { conta, linhas: daConta.length, entrou, saiu, saldoInicial, saldoFinal, saldoBate, quebras };
}

export type EntradaLivro = {
  mes: string;
  regras: Regra[];
  asaas: { extrato: Movimento[]; nomePorPagamento?: Record<string, string>; saldoAgora?: number | null; caiuNaConta?: number } | null;
  inter: { linhas: LinhaInter[]; ate: string | null } | null;
  mp: { linhas: LinhaMP[]; saldoInicial: number | null; saldoFinal: number | null; atualizadoEm: string } | null;
  lancamentos: Pick<Lancamento, "id" | "data" | "tipo" | "forma" | "valor" | "descricao">[];
  hoje: string;
  /** Para a conferência cruzada com o Resumo do Financeiro. */
  fechamento?: { saiu: number; taxas: number; salario: number } | null;
};

export function montarLivroContas(p: EntradaLivro): LivroContas {
  const movs: Mov[] = [
    ...(p.asaas ? movsAsaas(p.asaas.extrato, p.mes, p.regras, p.asaas.nomePorPagamento) : []),
    ...(p.inter ? movsInter(p.inter.linhas, p.mes, p.regras) : []),
    ...(p.mp ? movsMP(p.mp.linhas, p.regras) : []),
    ...movsCaixa(p.lancamentos, p.mes),
  ];
  casarTransferencias(movs);
  movs.sort((a, b) => a.data.localeCompare(b.data));

  const contas: ResumoConta[] = [];
  if (p.asaas) contas.push(resumoConta("asaas", movs));
  if (p.inter) contas.push(resumoConta("inter", movs));
  if (p.mp) contas.push(resumoConta("mp", movs, p.mp.saldoInicial, p.mp.saldoFinal));
  contas.push(resumoConta("caixa", movs));

  const soma = (f: (m: Mov) => boolean) => c(movs.filter(f).reduce((t, m) => t + m.valor, 0));
  const doBox = (m: Mov) => m.conta !== "mp" || Boolean(m.doBox);
  // Entrou e saiu são líquidos por natureza: antecipação descontada fica na entrada, estorno na saída.
  const ehEntrada = (m: Mov) => m.natureza === "entrada" || (m.natureza === "ajuste" && m.valor > 0);
  const ehSaida = (m: Mov) => m.natureza === "saida" || m.natureza === "taxa" || (m.natureza === "ajuste" && m.valor < 0);
  const boxEntrou = soma((m) => doBox(m) && ehEntrada(m));
  const boxSaiu = c(-soma((m) => doBox(m) && ehSaida(m)));
  const deVerdade = soma((m) => m.conta !== "mp");
  const tudoEntrou = soma(ehEntrada);
  const tudoSaiu = c(-soma(ehSaida));

  const checagens: Checagem[] = [];
  for (const r of contas) {
    if (r.saldoBate === null) continue;
    const nome = NOME_CONTA[r.conta];
    checagens.push(
      r.saldoBate
        ? { ok: true, texto: `${nome}: saldo do começo + entradas − saídas = saldo do fim (${r.linhas} linhas conferidas).` }
        : {
            ok: false,
            texto:
              r.saldoInicial === null
                ? `${nome}: sem o saldo do começo do mês (falta o mês anterior). Não dá para conferir.`
                : `${nome}: o saldo não fecha (${r.quebras} linha(s) com saldo diferente). Falta ou sobra lançamento.`,
          },
    );
  }
  if (p.asaas?.saldoAgora != null && p.hoje.startsWith(p.mes)) {
    const fim = contas.find((r) => r.conta === "asaas")?.saldoFinal;
    if (fim != null)
      checagens.push(
        Math.abs(fim - p.asaas.saldoAgora) < 0.02
          ? { ok: true, texto: "Asaas: último saldo do extrato = saldo da conta agora." }
          : { ok: false, texto: `Asaas: extrato termina em ${fim.toFixed(2)}, conta mostra ${p.asaas.saldoAgora.toFixed(2)} agora (movimento novo ainda não carregado: toque em Atualizar).` },
      );
  }
  if (p.asaas?.caiuNaConta !== undefined) {
    const entradaAsaas = soma((m) => m.conta === "asaas" && m.natureza === "entrada" && m.rotulo === "Cobrança recebida");
    checagens.push(
      Math.abs(entradaAsaas - p.asaas.caiuNaConta) < 0.02
        ? { ok: true, texto: "Asaas: cobranças recebidas no livro = 'caiu na conta' do Financeiro." }
        : { ok: false, texto: `Asaas: livro soma ${entradaAsaas.toFixed(2)} de cobranças, Financeiro diz ${p.asaas.caiuNaConta.toFixed(2)}.` },
    );
  }
  if (p.fechamento) {
    // As saídas do Resumo (por categoria) e as do livro (linha a linha) saem das mesmas contas por caminhos diferentes.
    const doLivro = c(-soma((m) => m.conta !== "mp" && m.natureza === "saida")); // o Resumo não lê o MP
    const doResumo = c(p.fechamento.saiu - p.fechamento.salario);
    checagens.push(
      Math.abs(doLivro - doResumo) < 0.02
        ? { ok: true, texto: "Saídas do box: livro linha a linha = Resumo do Financeiro por categoria." }
        : { ok: false, texto: `Saídas do box: livro ${doLivro.toFixed(2)} × Resumo ${doResumo.toFixed(2)}. Diferença ${c(doLivro - doResumo).toFixed(2)}.` },
    );
  }
  const semPar = movs.filter((m) => m.natureza === "interna" && !m.par);
  checagens.push(
    semPar.length
      ? { ok: false, texto: `${semPar.length} transferência(s) entre contas sem a outra perna: ${semPar.map((m) => `${m.data.slice(8, 10)}/${m.data.slice(5, 7)} ${NOME_CONTA[m.conta]} ${Math.abs(m.valor).toFixed(2)}`).join(", ")}. Pode ter caído no mês vizinho ou numa conta não ligada.` }
      : { ok: true, texto: "Toda transferência entre contas achou a outra perna: nada contado duas vezes." },
  );
  // Lançado à mão que também apareceu num banco no mesmo valor e dia: provável duplicado.
  const banco = movs.filter((m) => m.conta !== "caixa" && m.natureza === "entrada");
  const duplicados = movs.filter((m) => m.conta === "caixa" && m.valor > 0 && banco.some((b) => Math.abs(b.valor - m.valor) < 0.005 && Math.abs(dias(m.data, b.data)) <= 1));
  checagens.push(
    duplicados.length
      ? { ok: false, texto: `${duplicados.length} entrada(s) lançada(s) à mão com o mesmo valor e dia de uma entrada do banco: ${duplicados.map((m) => `${m.quem} ${m.valor.toFixed(2)}`).join(", ")}. Se for a mesma, apague no Caixa.` }
      : { ok: true, texto: "Nenhum lançamento à mão repete uma entrada de banco." },
  );
  const fimDoMes = new Date(Date.UTC(Number(p.mes.slice(0, 4)), Number(p.mes.slice(5, 7)), 0)).toISOString().slice(0, 10);
  const precisaAte = p.hoje < fimDoMes ? p.hoje : fimDoMes;
  if (!p.inter?.ate || p.inter.ate < p.mes + "-01") checagens.push({ ok: false, texto: "Inter: sem extrato deste mês. Suba o CSV no Financeiro." });
  else if (dias(p.inter.ate, precisaAte) > 3) checagens.push({ ok: false, texto: `Inter: extrato só até ${p.inter.ate.slice(8, 10)}/${p.inter.ate.slice(5, 7)}. Suba o CSV mais novo.` });
  if (!p.mp) checagens.push({ ok: false, texto: "Mercado Pago: robô ainda sem este mês." });
  else if (p.hoje.startsWith(p.mes) && dias(p.mp.atualizadoEm.slice(0, 10), p.hoje) > 1) checagens.push({ ok: false, texto: "Mercado Pago: robô das 6h não atualizou ontem nem hoje." });

  return {
    mes: p.mes,
    movimentos: movs,
    contas,
    box: {
      entrou: boxEntrou,
      saiu: boxSaiu,
      ficou: c(boxEntrou - boxSaiu),
      retiradas: c(-soma((m) => doBox(m) && m.natureza === "retirada")),
      aportes: soma((m) => m.conta !== "mp" && m.natureza === "aporte"),
      deVerdade,
      paraVoce: c(boxEntrou - boxSaiu - deVerdade),
    },
    tudo: { entrou: tudoEntrou, saiu: tudoSaiu, ficou: c(tudoEntrou - tudoSaiu) },
    internas: c(soma((m) => m.natureza === "interna" && m.valor > 0)),
    checagens,
  };
}

