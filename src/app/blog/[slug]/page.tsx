import { getPostBySlug, getBlogPosts } from "@/lib/blog";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { siteConfig } from "@/lib/site";
import Link from "next/link";
import { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const post = await getPostBySlug(resolvedParams.slug);
  
  if (!post) {
    return { title: 'Post não encontrado' };
  }

  return {
    title: post.meta.title,
    description: post.meta.description,
    alternates: {
      canonical: `/blog/${resolvedParams.slug}`,
    },
    openGraph: {
      title: post.meta.title,
      description: post.meta.description,
      type: "article",
      publishedTime: post.meta.date,
      siteName: "Caiçara Fit",
      locale: "pt_BR",
      images: [{ url: siteConfig.heroImage, alt: "Galera da Caiçara Fit na orla de São Vicente" }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.meta.title,
      description: post.meta.description,
      images: [siteConfig.heroImage],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const resolvedParams = await params;
  const post = await getPostBySlug(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  // Schema Markup (Article + Breadcrumb)
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.meta.title,
      description: post.meta.description,
      datePublished: post.meta.date,
      dateModified: post.meta.date,
      image: `${siteConfig.siteUrl}${siteConfig.heroImage}`,
      mainEntityOfPage: `${siteConfig.siteUrl}/blog/${resolvedParams.slug}`,
      author: {
        "@type": "Organization",
        name: "Caiçara Fit",
        url: siteConfig.siteUrl,
      },
      publisher: {
        "@type": "Organization",
        name: "Caiçara Fit",
        logo: { "@type": "ImageObject", url: `${siteConfig.siteUrl}/images/logo.png` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://caicara.store/" },
        { "@type": "ListItem", position: 2, name: "Blog", item: "https://caicara.store/blog" },
        { "@type": "ListItem", position: 3, name: post.meta.title },
      ],
    },
  ];

  const data = new Date(`${post.meta.date}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <article className="pb-20">
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <header className="no-escuro grao bg-preto py-14 text-white sm:py-20">
        <div className="container max-w-4xl">
          <Link href="/blog" className="inline-flex items-center gap-2 font-semibold text-white/70 hover:text-caicara-yellow">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Blog
          </Link>
          <p className="mt-8 font-semibold text-caicara-yellow">
            {post.meta.category}, {data}
          </p>
          <h1 className="mt-3 font-heading text-[clamp(2.4rem,6vw,4.5rem)] uppercase leading-[0.95]">{post.meta.title}</h1>
          <p className="texto mt-5 text-xl leading-relaxed text-white/80">{post.meta.description}</p>
        </div>
      </header>

      <div className="container mt-12 max-w-3xl">
        <div className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:font-normal prose-headings:uppercase prose-headings:leading-tight prose-h2:text-4xl prose-h3:text-2xl prose-a:font-semibold prose-a:text-preto prose-a:decoration-caicara-yellow prose-a:decoration-2 prose-a:underline-offset-4 prose-strong:text-preto">
          <MDXRemote source={post.content} />
        </div>

        <aside className="mt-16 bg-caicara-yellow p-8 sm:p-10">
          <h2 className="font-heading text-4xl uppercase leading-none">Quer sentir na prática?</h2>
          <p className="texto mt-3 text-lg">A primeira semana no cross e no Hybrid é grátis. É só mandar mensagem e escolher o horário.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="https://api.whatsapp.com/send?phone=5513920013547&text=Oi! Li um texto do blog e quero marcar minha semana grátis."
              target="_blank"
              rel="noopener noreferrer"
              className="btn bg-preto text-white shadow-[4px_4px_0_#fff] hover:bg-zinc-800"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              Marcar minha semana grátis
            </a>
            <Link href="/blog" className="font-bold underline underline-offset-4">
              Ler outro texto
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
