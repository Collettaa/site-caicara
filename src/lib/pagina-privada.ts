import path from "node:path";

// Página que só abre com o link: o HTML fica no volume (/app/data/paginas/<chave>.html), nunca no git,
// porque este repositório é público. A chave é o próprio segredo: 32 caracteres hexadecimais.
export const chaveValida = (chave: unknown): chave is string => typeof chave === "string" && /^[0-9a-f]{32}$/.test(chave);

export function arquivoDaPagina(chave: string): string {
  if (!chaveValida(chave)) throw new Error("chave inválida");
  return path.join(process.env.DATA_DIR ?? path.join(process.cwd(), "data"), "paginas", `${chave}.html`);
}
