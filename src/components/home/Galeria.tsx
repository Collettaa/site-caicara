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
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {fotos.map((f, i) => (
          <li key={f.src} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              type="button"
              onClick={() => abrir(i)}
              className="group relative block w-full overflow-hidden bg-concreto"
              aria-label={`Ampliar foto: ${f.legenda}`}
            >
              <Image
                src={f.src}
                alt={f.alt}
                width={f.largura}
                height={f.altura}
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-8 text-left text-sm font-semibold text-white">
                {f.legenda}
              </span>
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
