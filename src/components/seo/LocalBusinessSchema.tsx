import { siteConfig } from "@/lib/site";

export function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": ["ExerciseGym", "HealthClub"],
    "@id": `${siteConfig.siteUrl}#business`,
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.siteUrl,
    image: [`${siteConfig.siteUrl}/images/logo.png`, `${siteConfig.siteUrl}${siteConfig.heroImage}`],
    logo: `${siteConfig.siteUrl}/images/logo.png`,
    telephone: siteConfig.phoneE164,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.streetAddress,
      addressLocality: siteConfig.address.locality,
      addressRegion: siteConfig.address.region,
      postalCode: siteConfig.address.postalCode,
      addressCountry: siteConfig.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.geo.latitude,
      longitude: siteConfig.geo.longitude,
    },
    // Horário das aulas (grade de 02/12/2026): primeira turma às 6h, última às 20h30.
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "06:00:00",
        closes: "21:30:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "10:00:00",
        closes: "11:00:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Sunday",
        opens: "09:00:00",
        closes: "10:00:00",
      },
    ],
    foundingDate: "2015-01-12",
    areaServed: [
      {
        "@type": "City",
        name: "São Vicente",
      },
      {
        "@type": "AdministrativeArea",
        name: "Baixada Santista",
      },
    ],
    hasMap: siteConfig.googleMapsUrl,
    knowsAbout: ["cross training", "treino funcional", "Hyrox", "treino Hybrid", "futevôlei", "vôlei de praia", "condicionamento físico"],
    sameAs: [siteConfig.instagramUrl, siteConfig.googleMapsUrl],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
