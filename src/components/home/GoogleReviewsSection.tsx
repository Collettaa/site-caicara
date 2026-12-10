import { Star } from "lucide-react";
import { siteConfig } from "@/lib/site";

type GoogleReviewsSectionProps = {
  fallbackMapsUrl: string;
  reviewUrl: string;
};

/**
 * Avaliações reais, copiadas do Google Maps em 10/12/2026 (texto do aluno, sem edição).
 * A API do Places está com "caller does not have permission" na VPS; quando voltar, dá para puxar ao vivo.
 */
const avaliacoes = [
  {
    nome: "Weslley Coimbra",
    quando: "há 3 meses",
    texto:
      "Ambiente acolhedor e professores excelentes. Todo mundo te incentiva e faz você se sentir bem desde o primeiro treino. Recomendo muito!",
  },
  {
    nome: "Raquel Otero",
    quando: "há 3 meses",
    texto:
      "Caiçara fit é o melhor lugar p treinar. Energia boa o treino passa rapidinho e mto bem acompanhados pelo Gabriel, excelente profissional 🙏🏼",
  },
  {
    nome: "Henryck Santos",
    quando: "há 3 meses",
    texto:
      "Treino no box com frequência e realmente gosto do ambiente. Os professores são aplicados e atentos, o espaço costuma ter bom material e a energia das aulas é muito positiva.",
  },
];

const giros = ["-rotate-2", "rotate-1", "-rotate-1"];

export function GoogleReviewsSection({ fallbackMapsUrl, reviewUrl }: GoogleReviewsSectionProps) {
  return (
    <section className="no-escuro grao rasgo relative bg-preto py-20 text-white sm:py-28">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <h2 className="titulo-arte">
            <span className="fina text-[clamp(2rem,4.5vw,3.2rem)] text-caicara-yellow">
              {siteConfig.googleRating} no Google, {siteConfig.googleReviewsCount} avaliações
            </span>
            <span className="forte text-[clamp(3rem,7vw,5.5rem)]">Quem treina aqui conta.</span>
          </h2>
          <div className="flex gap-1 pb-3" aria-label={`Nota ${siteConfig.googleRating} de 5`}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="h-7 w-7 fill-caicara-yellow text-caicara-yellow" aria-hidden />
            ))}
          </div>
        </div>

        <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {avaliacoes.map((a, i) => (
            <li key={a.nome} className={`bilhete text-preto motion-reduce:rotate-0 ${giros[i]}`}>
              <span className="crepe-topo absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-3 bg-[rgba(236,226,196,0.9)]" aria-hidden />
              <div className="flex gap-0.5" aria-hidden>
                {Array.from({ length: 5 }, (_, s) => (
                  <Star key={s} className="h-4 w-4 fill-preto text-preto" />
                ))}
              </div>
              <blockquote className="mt-3 text-lg leading-relaxed">“{a.texto}”</blockquote>
              <p className="pincel mt-4 text-lg">— {a.nome}</p>
              <p className="text-xs text-zinc-500">Google, {a.quando}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a href={fallbackMapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-amarelo">
            Ler todas no Google
          </a>
          <a href={reviewUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-caicara-yellow decoration-2 underline-offset-4 hover:text-caicara-yellow">
            Já treina aqui? Deixe a sua
          </a>
        </div>
      </div>
    </section>
  );
}
