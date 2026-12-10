"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export type FotoGaleria = {
  src: string;
  alt: string;
  legenda: string;
  largura: number;
  altura: number;
};

/** Mosaico de fotos reais. Clique abre a foto grande; setas do teclado passam; Esc fecha. */
const GIROS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-1", "-rotate-2"];

export function Galeria({ fotos }: { fotos: FotoGaleria[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [aberta, setAberta] = useState<number | null>(null);

  const abrir = (i: number) => {
    setAberta(i);
    dialogRef.current?.showModal();
  };

  const fechar = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  const passar = useCallback(
    (delta: number) => setAberta((atual) => (atual === null ? atual : (atual + delta + fotos.length) % fotos.length)),
    [fotos.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") passar(1);
      if (e.key === "ArrowLeft") passar(-1);
    };
    const onClose = () => setAberta(null);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [passar]);

  const foto = aberta === null ? null : fotos[aberta];

  return (
    <>
      {/* Colagem de polaroides com fita crepe, como nas artes do Instagram. */}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-4">
        {fotos.map((f, i) => (
          <li key={f.src} className={`${GIROS[i % GIROS.length]} motion-reduce:rotate-0`}>
            <button
              type="button"
              onClick={() => abrir(i)}
              className="polaroide group block w-full text-left transition-transform duration-200 hover:z-10 hover:scale-[1.04] hover:rotate-0 motion-reduce:transition-none"
              aria-label={`Ampliar foto: ${f.legenda}`}
            >
              {i % 3 === 0 ? <span className="crepe-topo" aria-hidden /> : null}
              <Image
                src={f.src}
                alt={f.alt}
                width={f.largura}
                height={f.altura}
                sizes="(max-width: 1024px) 45vw, 22vw"
                className="aspect-[4/5] w-full object-cover"
              />
              <span className="legenda block">{f.legenda}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Foto ampliada"
        className="m-0 h-[100svh] max-h-none w-screen max-w-none bg-black/90 p-0 backdrop:bg-black/60"
        onClick={(e) => {
          if (e.target === e.currentTarget) fechar();
        }}
      >
        {foto ? (
          <figure className="relative flex h-full w-full flex-col items-center justify-center px-2 py-14 sm:px-16">
            <Image
              src={foto.src}
              alt={foto.alt}
              width={foto.largura}
              height={foto.altura}
              sizes="100vw"
              className="h-auto max-h-[78svh] w-auto max-w-[92vw] object-contain"
            />
            <figcaption className="mt-3 text-center text-white">{foto.legenda}</figcaption>
            <button
              type="button"
              onClick={fechar}
              className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center bg-white text-preto"
              aria-label="Fechar foto"
            >
              <X className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => passar(-1)}
              className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-caicara-yellow text-preto"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => passar(1)}
              className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-caicara-yellow text-preto"
              aria-label="Próxima foto"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </figure>
        ) : null}
      </dialog>
    </>
  );
}
