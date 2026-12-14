import type { Metadata } from "next";
import { Arvore } from "@/components/arvore/Arvore";
import { InscricaoArvoreForm } from "@/components/arvore/InscricaoArvoreForm";
import { arvore, agoraArvore, diasQueFaltam, inscricoesAbertas, movimentosAbertos, rotulosAbertura } from "@/lib/arvore";
import { siteConfig } from "@/lib/site";

// Um movimento abre por dia, sem deploy.
export const dynamic = "force-dynamic";

const descricao =
  "Treino de Natal na Caiçara Fit, em São Vicente: quinta, 24/12, às 10h. São 12 movimentos, um abre por dia até 23/12. Faça sua inscrição.";

export const metadata: Metadata = {
  title: "12 Dias de Natal | Inscrição",
  description: descricao,
  alternates: { canonical: "/arvore" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/arvore",
    title: "12 Dias de Natal na Caiçara Fit",
    description: "Quinta, 24/12, às 10h. Um movimento abre por dia.",
    images: [{ url: "/images/arvore/og.jpg", width: 1200, height: 630, alt: "Árvore de Natal com os 12 movimentos do treino" }],
  },
  twitter: { card: "summary_large_image", title: "12 Dias de Natal na Caiçara Fit", images: ["/images/arvore/og.jpg"] },
};

export default function ArvorePage() {
  const agora = agoraArvore();
  const faltam = diasQueFaltam(agora);
  const abertas = inscricoesAbertas(agora);

  return (
    <>
      <Arvore abertos={movimentosAbertos(agora)} rotulos={rotulosAbertura(agora)}>
        <h1 className="titulo-arte">
          <span className="forte text-[clamp(5rem,13vw,9.5rem)] !leading-[0.8]">12 dias de Natal</span>
        </h1>
        <p className="mt-7 text-2xl font-extrabold text-caicara-yellow sm:text-3xl">{arvore.dataLabel}</p>
        <p className="mt-4 max-w-[38ch] text-xl leading-snug">
          Uma árvore com 12 movimentos. Todo dia abre um, e na véspera de Natal a galera faz todos, cada um no seu ritmo.
        </p>
        {abertas ? (
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="#inscricao" className="btn btn-amarelo min-h-16 px-8 text-lg">
              Fazer minha inscrição
            </a>
            <p className="text-lg">{faltam === 0 ? "É hoje!" : faltam === 1 ? "É amanhã!" : `Faltam ${faltam} dias`}</p>
          </div>
        ) : (
          <p className="mt-8 text-xl font-bold">As inscrições encerraram. Valeu, galera!</p>
        )}
      </Arvore>

      <section className="bg-white py-16 text-preto sm:py-24">
        <div className="container">
          <h2 className="titulo-arte">
            <span className="forte text-[clamp(2.6rem,6vw,4.5rem)]">Antes de vir</span>
          </h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-3">
            <div>
              <dt className="text-xl font-extrabold">O tamanho do treino</dt>
              <dd className="mt-2 text-zinc-700">
                Do round 1 ao 12 são 1.200 m de corrida e 352 repetições. O coach ajusta carga e quantidade para você.
              </dd>
            </div>
            <div>
              <dt className="text-xl font-extrabold">O que levar</dt>
              <dd className="mt-2 text-zinc-700">Tênis, água e toalha. O resto está no box.</dd>
            </div>
            <div>
              <dt className="text-xl font-extrabold">Onde é</dt>
              <dd className="mt-2 text-zinc-700">
                {siteConfig.address.streetAddress}, {siteConfig.address.locality}.{" "}
                <a href={siteConfig.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-preto underline">
                  Abrir no mapa
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {abertas ? (
        <section id="inscricao" className="scroll-mt-16 bg-[#a80f22] py-16 text-white sm:py-24">
          <div className="container">
            <div className="mx-auto max-w-xl">
              <h2 className="titulo-arte text-center">
                <span className="forte text-[clamp(3rem,8vw,5rem)]">Põe seu nome na árvore</span>
              </h2>
              <p className="mb-8 mt-3 text-center text-lg">{arvore.dataLabel}</p>
              <InscricaoArvoreForm whatsappFinal={arvore.whatsappFinal} dataLabel={arvore.dataLabel} />
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
