import Link from "next/link";
import { navigationLinks, siteConfig } from "@/lib/site";
import { LogoKb } from "./LogoKb";

export function Footer() {
  const { address } = siteConfig;

  return (
    <footer className="no-escuro grao bg-preto pt-16 pb-8 text-white/70">
      <div className="container">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3 text-white">
              <LogoKb title="Caiçara Fit" className="h-12 w-auto text-caicara-yellow" />
              <span className="font-heading text-3xl uppercase tracking-wide">Caiçara Fit</span>
            </Link>
            <p className="mt-5 max-w-sm leading-relaxed">
              Seu box na praia. Cross, Hybrid e futevôlei em São Vicente desde {siteConfig.foundedYear}.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-xl uppercase tracking-wide text-white">Navegar</h2>
            <ul className="mt-4 grid gap-2">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-caicara-yellow">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-xl uppercase tracking-wide text-white">Onde estamos</h2>
            <address className="mt-4 grid gap-2 not-italic">
              <a href={siteConfig.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-caicara-yellow">
                {address.streetAddress}, Centro
                <br />
                {address.locality}/{address.region}, CEP {address.postalCode}
              </a>
              <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-caicara-yellow">
                WhatsApp {siteConfig.phoneDisplay}
              </a>
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-caicara-yellow">
                Instagram {siteConfig.instagramHandle}
              </a>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/50 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} Caiçara Fit</p>
          <Link href="/politica-de-privacidade" className="hover:text-caicara-yellow">
            Política de privacidade
          </Link>
        </div>
      </div>
    </footer>
  );
}
