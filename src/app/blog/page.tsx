import Link from "next/link";
import type { Metadata } from "next";
import { getBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog: treino, Hyrox e futevôlei em São Vicente",
  description:
    "Textos da Caiçara Fit para quem quer começar a treinar em São Vicente: cross, Hybrid e Hyrox, futevôlei, mobilidade e como escolher onde treinar.",
  alternates: { canonical: "/blog" },
};

function dataCurta(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
}

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <>
      <section className="no-escuro grao bg-preto py-16 text-white sm:py-20">
        <div className="container">
          <h1 className="font-heading text-[clamp(3rem,8vw,6.5rem)] uppercase leading-[0.9]">Blog</h1>
          <p className="texto mt-5 text-xl leading-relaxed text-white/85">
            Pra quem está pensando em começar: como funciona o treino, o que esperar da primeira aula e onde treinar em São
            Vicente.
          </p>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="container">
          {posts.length === 0 ? (
            <p className="text-lg text-zinc-600">Ainda não tem texto publicado. Volta daqui a uns dias.</p>
          ) : (
            <ul className="border-t-2 border-preto">
              {posts.map((post) => (
                <li key={post.slug} className="border-b-2 border-preto">
                  <Link href={`/blog/${post.slug}`} className="group grid gap-2 py-7 md:grid-cols-[11rem_1fr] md:gap-10">
                    <p className="text-sm font-semibold text-zinc-600">
                      {post.category}
                      <span className="block font-normal">{dataCurta(post.date)}</span>
                    </p>
                    <div>
                      <h2 className="text-2xl font-extrabold leading-snug group-hover:underline sm:text-3xl">{post.title}</h2>
                      <p className="texto mt-2 leading-relaxed text-zinc-700">{post.description}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
