export const siteConfig = {
  name: "Caiçara Fit",
  siteUrl: "https://caicara.store",
  adsensePublisherId: "ca-pub-9835692283497091",
  heroImage: "/images/site/praia-galera.jpg",
  instagramUrl: "https://instagram.com/caicarafit013",
  instagramHandle: "@caicarafit013",
  phoneDisplay: "(13) 92001-3547",
  phoneE164: "+5513920013547",
  description:
    "Box de cross, Hybrid (treino estilo Hyrox) e futevôlei no Centro de São Vicente, desde 2015. Coach adaptando cada movimento e a primeira semana grátis no cross e no Hybrid.",
  whatsappUrl:
    "https://api.whatsapp.com/send?phone=5513920013547&text=Olá! Gostaria de falar com a Caiçara Fit.",
  trialWhatsappUrl:
    "https://api.whatsapp.com/send?phone=5513920013547&text=Oi! Vi o site e quero marcar minha semana grátis na Caiçara.",
  beachTrialWhatsappUrl:
    "https://api.whatsapp.com/send?phone=5513920013547&text=Oi! Vi o site e quero marcar minha aula grátis de futevôlei/vôlei de praia.",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Cai%C3%A7ara%20Fit%20S%C3%A3o%20Vicente&query_place_id=ChIJAQBsHr0czpQR9Qu0l187v9A",
  googleRating: "4,9",
  // Lido no Google Maps em 10/12/2026.
  googleReviewsCount: 95,
  foundedYear: 2015,
  googleReviewUrl: process.env.GOOGLE_PLACE_ID
    ? `https://search.google.com/local/writereview?placeid=${process.env.GOOGLE_PLACE_ID}`
    : "https://www.google.com/maps/search/?api=1&query=Cai%C3%A7ara%20Fit%20S%C3%A3o%20Vicente",
  address: {
    streetAddress: "Av. Embaixador Pedro de Toledo, 593",
    locality: "São Vicente",
    region: "SP",
    postalCode: "11320-440",
    country: "BR",
  },
  geo: {
    latitude: -23.9618,
    longitude: -46.3322,
  },
};

/** Loja no menu e no sitemap só com LOJA_NO_MENU=1 (lido no build: ver `env` em next.config.ts). */
export const lojaNoMenu = process.env.LOJA_NO_MENU === "1";

export const navigationLinks = [
  // 12 Dias de Natal, 24/12/2026: tirar do menu depois do treino.
  { href: "/arvore", label: "12 Dias de Natal" },
  { href: "/#horarios", label: "Horários" },
  { href: "/sobre", label: "Sobre" },
  { href: "/eventos", label: "Eventos" },
  ...(lojaNoMenu ? [{ href: "/loja", label: "Loja" }] : []),
  { href: "/blog", label: "Blog" },
  { href: "/contato", label: "Contato" },
];

/**
 * Grade de aulas (Gabriel, 02/12/2026; Context/organization.md). Mudou a grade: mudar aqui.
 * Quarta é o dia do Hybrid no lugar do cross, nos mesmos horários.
 */
export const grade = {
  semana: ["6h", "7h", "8h", "9h", "12h", "16h15", "18h30", "19h30", "20h30"],
  turmasMenores: ["7h", "9h"],
  sabado: "10h",
  domingo: "9h",
  futevolei: { dias: "seg a qui", horarios: ["6h", "7h", "8h", "17h30", "18h30", "19h30"] },
  volei: { dias: "ter e qui", horarios: ["18h30", "19h30"] },
};
