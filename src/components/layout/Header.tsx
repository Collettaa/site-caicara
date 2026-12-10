"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { navigationLinks, siteConfig } from "@/lib/site";
import { LogoKb } from "./LogoKb";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="no-escuro sticky top-0 z-50 w-full bg-preto text-white">
      <div className="container">
        <div className="flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Caiçara Fit, página inicial">
            <LogoKb title="Caiçara Fit" className="h-9 w-auto text-caicara-yellow md:h-10" />
            <span className="font-heading text-2xl uppercase leading-none tracking-wide">Caiçara Fit</span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-7 text-[15px] font-semibold text-white/80 lg:flex">
            {navigationLinks.map((link) => (
              <Link key={link.href} href={link.href} className="py-2 transition-colors hover:text-caicara-yellow">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={siteConfig.trialWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-11 items-center bg-caicara-yellow px-5 text-[15px] font-extrabold text-preto transition-colors hover:bg-ambar sm:inline-flex"
            >
              Semana grátis
            </a>

            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center text-white lg:hidden"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setIsMenuOpen((current) => !current)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {isMenuOpen ? (
          <div id="mobile-menu" className="border-t border-white/10 pb-6 pt-2 lg:hidden">
            <nav aria-label="Principal" className="flex flex-col">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="border-b border-white/10 py-3.5 font-heading text-2xl uppercase tracking-wide text-white"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <a
                href={siteConfig.trialWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-amarelo mt-5"
                onClick={() => setIsMenuOpen(false)}
              >
                Marcar minha semana grátis
              </a>
            </nav>
          </div>
        ) : null}
      </div>
    </header>
  );
}
