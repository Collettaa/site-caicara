import { armazem } from "./armazem";

// Fila da volta para assinatura no cartão (dez/2026). Quem escreve é o script da VPS
// /root/assinaturas/assinaturas_cartao.py (timer 10h e 19h); o admin só lê.

export type Aluno = {
  nome: string;
  valor: number;
  dia: number;
  tipo: "atrasado" | "nova" | "link" | "ok";
  envio: string;
  status: "aguardando" | "enviado" | "atrasado_pago" | "concluido" | "ok" | "erro";
  envio_assinatura?: string;
  venc_atrasado?: string;
  enviado_em?: string;
  link?: string | null;
  obs?: string;
  erro?: string;
  historico?: string[];
};

type Fila = { alunos: Aluno[]; atualizado?: string };

const fila = armazem<Fila>("assinaturas.json", () => ({ alunos: [] }));

export const lerAssinaturas = () => fila.ler();

const dm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

function diasEntre(a: string, b: string) {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);
}

export type Situacao = { rotulo: string; cor: "verde" | "amarelo" | "vermelho" | "cinza"; texto: string; chamar: boolean };

// O que está acontecendo e o que vem depois, em uma frase.
export function situacao(a: Aluno, hoje: string): Situacao {
  const parado = a.enviado_em ? diasEntre(a.enviado_em, hoje) : 0;
  const chamar = a.status === "enviado" && parado >= 3;
  const esperando = chamar ? ` Sem pagar há ${parado} dias: chamar no WhatsApp.` : "";
  switch (a.status) {
    case "ok":
      return { rotulo: "No cartão", cor: "verde", texto: "Já está no cartão, com cartão salvo. Nada a fazer.", chamar: false };
    case "concluido":
      return { rotulo: "Resolvido", cor: "verde", texto: "Colocou o cartão. Os próximos meses caem sozinhos.", chamar: false };
    case "erro":
      return { rotulo: "Erro", cor: "vermelho", texto: `Deu erro: ${a.erro ?? "?"}. O robô tenta de novo às 10h e às 19h.`, chamar: false };
    case "atrasado_pago":
      return { rotulo: "Pagou a atrasada", cor: "amarelo", texto: `Pagou novembro. Dia ${dm(a.envio_assinatura!)} sai o link da assinatura nova (só cartão).`, chamar: false };
    case "enviado":
      if (a.tipo === "atrasado")
        return { rotulo: "Link mandado", cor: "amarelo", texto: `Cobrança atrasada (Pix ou cartão) mandada em ${dm(a.enviado_em ?? hoje)}. Dia ${dm(a.envio_assinatura!)} sai a assinatura nova.${esperando}`, chamar };
      return { rotulo: "Link mandado", cor: "amarelo", texto: `Link da assinatura (só cartão) mandado em ${dm(a.enviado_em ?? hoje)}. Falta colocar o cartão.${esperando}`, chamar };
    default: {
      const quando = a.envio <= hoje ? "hoje" : `dia ${dm(a.envio)}`;
      if (a.tipo === "atrasado") return { rotulo: "Na fila", cor: "cinza", texto: `Sai ${quando}: cobrança da mensalidade atrasada (Pix ou cartão).`, chamar: false };
      if (a.tipo === "link") return { rotulo: "Na fila", cor: "cinza", texto: `Sai ${quando}: link para cadastrar o cartão.`, chamar: false };
      return { rotulo: "Na fila", cor: "cinza", texto: `Sai ${quando}: assinatura nova só cartão. Se o cartão passar sozinho, não manda nada.`, chamar: false };
    }
  }
}
