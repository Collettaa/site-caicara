// Barras lado a lado por mês (entrou × saiu). SVG puro, sem JS: abre rápido no celular do balcão.
// Mesma paleta da aba Financeiro: azul e laranja passam de 3:1 no branco; números exatos na tabela abaixo.

export const COR_ENTROU = "#2a78d6";
export const COR_SAIU = "#eb6834";

const brlK = (v: number) =>
  Math.abs(v) >= 1000 ? `R$ ${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil` : `R$ ${Math.round(v)}`;
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const rotuloMes = (mes: string, comAno = false) =>
  `${MES[Number(mes.slice(5, 7)) - 1]}${comAno || mes.endsWith("-01") ? `/${mes.slice(2, 4)}` : ""}`;

function escala(max: number) {
  if (max <= 0) return { teto: 100, marcas: [0, 50, 100] };
  const pot = 10 ** Math.floor(Math.log10(max));
  const teto = Math.ceil(max / pot) * pot;
  return { teto, marcas: [0, teto / 2, teto] };
}

export function Legenda() {
  return (
    <ul className="mb-2 flex gap-4 text-sm text-zinc-700">
      <li className="flex items-center gap-1.5">
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: COR_ENTROU }} /> Entrou
      </li>
      <li className="flex items-center gap-1.5">
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: COR_SAIU }} /> Saiu
      </li>
    </ul>
  );
}

export function BarrasMes({ meses, titulo }: { meses: { mes: string; entrou: number; saiu: number }[]; titulo: string }) {
  const W = 420;
  const H = 240;
  const M = { t: 10, r: 6, b: 26, l: 64 };
  const util = W - M.l - M.r;
  const alt = H - M.t - M.b;
  const { teto, marcas } = escala(Math.max(1, ...meses.map((m) => Math.max(m.entrou, m.saiu))));
  const passo = util / Math.max(1, meses.length);
  const barra = Math.max(1.5, (passo - 3) / 2);
  const y = (v: number) => M.t + alt - (v / teto) * alt;
  const cadaRotulo = Math.ceil(meses.length / 9);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-3xl" role="img" aria-label={titulo}>
      {marcas.map((m) => (
        <g key={m}>
          <line x1={M.l} x2={W - M.r} y1={y(m)} y2={y(m)} stroke="#e4e4e7" strokeWidth={1} />
          <text x={M.l - 6} y={y(m) + 4} textAnchor="end" fontSize={12} fill="#71717a">
            {brlK(m)}
          </text>
        </g>
      ))}
      {meses.map((m, i) => {
        const x = M.l + i * passo + 1.5;
        return (
          <g key={m.mes}>
            <rect x={x} y={y(m.entrou)} width={barra} height={y(0) - y(m.entrou)} rx={Math.min(3, barra / 2)} fill={COR_ENTROU}>
              <title>{`${rotuloMes(m.mes, true)}: entrou ${brlK(m.entrou)}`}</title>
            </rect>
            <rect x={x + barra} y={y(m.saiu)} width={barra} height={y(0) - y(m.saiu)} rx={Math.min(3, barra / 2)} fill={COR_SAIU}>
              <title>{`${rotuloMes(m.mes, true)}: saiu ${brlK(m.saiu)}`}</title>
            </rect>
            {i % cadaRotulo === 0 ? (
              <text x={x + barra} y={H - 8} textAnchor="middle" fontSize={12} fill="#71717a">
                {rotuloMes(m.mes)}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/** Barras horizontais: para onde foi o dinheiro do box no mês. */
export function BarrasCategoria({ itens }: { itens: { nome: string; valor: number }[] }) {
  const max = Math.max(1, ...itens.map((i) => i.valor));
  return (
    <ul className="space-y-2">
      {itens.map((i) => (
        <li key={i.nome}>
          <div className="flex justify-between text-sm">
            <span>{i.nome}</span>
            <strong>{i.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong>
          </div>
          <div className="mt-1 h-3 rounded-full bg-zinc-100">
            <div className="h-3 rounded-full" style={{ width: `${(i.valor / max) * 100}%`, background: COR_SAIU }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
