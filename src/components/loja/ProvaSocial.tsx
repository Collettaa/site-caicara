import { Star } from "lucide-react";

export function ProvaSocial() {
  return (
    <p className="inline-flex items-center gap-2 text-sm text-zinc-700">
      <span className="inline-flex text-[#e0b800]" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className="h-4 w-4 fill-current" />
        ))}
      </span>
      Nota 4,9 no Google, com 95 avaliações de quem treina no box.
    </p>
  );
}
