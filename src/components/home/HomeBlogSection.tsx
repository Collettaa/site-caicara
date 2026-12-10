import Link from "next/link";
import { getBlogPosts } from "@/lib/blog";

function dataCurta(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export async function HomeBlogSection() {
  const posts = (await getBlogPosts()).slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section className="bg-concreto py-20 sm:py-24">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="titulo-arte">
            <span className="fina text-[clamp(1.8rem,4vw,2.8rem)]">Pra ler antes do</span>
            <span className="forte text-[clamp(2.6rem,6vw,4.5rem)]">primeiro treino</span>
          </h2>
          <Link href="/blog" className="font-bold underline decoration-2 underline-offset-4 hover:text-zinc-600">
            Todos os textos do blog
          </Link>
        </div>
        <ul className="mt-10 grid gap-px bg-preto/20 md:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug} className="bg-concreto md:first:*:pl-0">
              <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col py-6 md:px-6">
                <p className="text-sm font-semibold text-zinc-600">
                  {post.category}, {dataCurta(post.date)}
                </p>
                <h3 className="mt-3 text-xl font-extrabold leading-snug group-hover:underline">{post.title}</h3>
                <p className="mt-3 line-clamp-3 leading-relaxed text-zinc-700">{post.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
