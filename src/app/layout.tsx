import type { Metadata } from "next";
import { Anton, Archivo, Permanent_Marker } from "next/font/google";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LocalBusinessSchema } from "@/components/seo/LocalBusinessSchema";
import { siteConfig } from "@/lib/site";

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// Archivo com largura variável e itálico: é o título das artes do Instagram (fino + condensado pesado itálico).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
  display: "swap",
});

// Letra de pincel: só no quadro de horários e nas notas da loja. Não precisa de preload.
const marker = Permanent_Marker({
  variable: "--font-marker-hand",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: "Box de cross e academia em São Vicente | Caiçara Fit",
    template: "%s | Caiçara Fit",
  },
  description:
    "Cross, funcional e Hybrid (estilo Hyrox) no Centro de São Vicente desde 2015. Aula experimental grátis: a 1ª semana é por nossa conta. 4,9 no Google.",
  applicationName: siteConfig.name,
  category: "fitness",
  keywords: [
    "academia em São Vicente",
    "box de cross em São Vicente",
    "crosstraining São Vicente",
    "treino funcional São Vicente",
    "Hyrox São Vicente",
    "treino Hybrid São Vicente",
    "futevôlei São Vicente",
    "vôlei de praia São Vicente",
    "aula experimental grátis São Vicente",
    "treino para iniciante São Vicente",
    "Caiçara Fit",
    "Baixada Santista",
  ],
  authors: [{ name: siteConfig.name }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    title: "Caiçara Fit | Box de cross em São Vicente",
    description:
      "Cross, Hybrid e futevôlei no Centro de São Vicente. Primeira semana grátis no cross e no Hybrid.",
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.heroImage,
        width: 1600,
        height: 1067,
        alt: "Galera da Caiçara Fit reunida na orla de São Vicente depois do treino",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Caiçara Fit | Box de cross em São Vicente",
    description: "Cross, Hybrid e futevôlei no Centro de São Vicente. Primeira semana grátis.",
    images: [siteConfig.heroImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "google-adsense-account": siteConfig.adsensePublisherId,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${anton.variable} ${archivo.variable} ${marker.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white font-sans text-[17px] text-preto">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-caicara-yellow focus:px-4 focus:py-2 focus:font-bold">
          Pular para o conteúdo
        </a>
        <LocalBusinessSchema />
        <Header />
        <main id="conteudo" className="flex flex-1 flex-col">{children}</main>
        <Footer />
        <Script
          id="adsbygoogle-init"
          strategy="lazyOnload"
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${siteConfig.adsensePublisherId}`}
        />
        {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
      </body>
    </html>
  );
}
