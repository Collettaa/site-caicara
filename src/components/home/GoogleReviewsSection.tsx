import { Star } from "lucide-react";
import { siteConfig } from "@/lib/site";

type GoogleReviewsSectionProps = {
  fallbackMapsUrl: string;
  reviewUrl: string;
};

/**
 * Nota do Google sem depoimento inventado: os textos antigos (Mariana, Rafael, Juliana) eram de modelo.
 * Quando a API do Places voltar (/api/google-reviews), dá para mostrar avaliações reais aqui.
 */
export function GoogleReviewsSection({ fallbackMapsUrl, reviewUrl }: GoogleReviewsSectionProps) {
  return (
    <section className="border-y-2 border-preto bg-concreto py-16 sm:py-20">
      <div className="container grid gap-8 md:grid-cols-[auto_1fr] md:items-center md:gap-16">
        <div className="flex items-end gap-4">
          <p className="font-heading text-[clamp(5rem,14vw,9rem)] leading-[0.8]">{siteConfig.googleRating}</p>
          <div className="pb-2">
            <div className="flex gap-0.5" aria-hidden>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="h-5 w-5 fill-preto text-preto" />
              ))}
            </div>
            <p className="mt-1 font-bold">no Google</p>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-extrabold sm:text-3xl">Mais de 100 alunos já contaram como é treinar aqui.</h2>
          <p className="texto mt-3 text-lg leading-relaxed text-zinc-700">Leia antes de vir. É o jeito mais honesto de saber se a Caiçara é pra você.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={fallbackMapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-contorno">
              Ler as avaliações
            </a>
            <a href={reviewUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4 hover:text-zinc-600">
              Já treina aqui? Deixe a sua
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
