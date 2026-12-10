import type { FotoGaleria } from "@/components/home/Galeria";

/**
 * Fotos reais do acervo (Pictures\Caiçara), exportadas em 1600 px sem EXIF para public/images/site/.
 * Antes de trocar: conferir marca/fotos-proibidas.txt no projeto Caicara.app e camiseta com "CrossFit".
 */
export const fotos = {
  praiaGalera: { src: "/images/site/praia-galera.jpg", largura: 1600, altura: 1067 },
  praiaGalera2: { src: "/images/site/praia-galera-2.jpg", largura: 1600, altura: 1067 },
  afundoTodasIdades: { src: "/images/site/afundo-todas-idades.jpg", largura: 1067, altura: 1600 },
  agachamentoCoach: { src: "/images/site/agachamento-coach.jpg", largura: 1067, altura: 1600 },
  trenoPraia: { src: "/images/site/treno-praia.jpg", largura: 1067, altura: 1600 },
};

/** Pessoas recortadas do kit das artes (marca/modelos/recortes), em WebP sem fundo. */
export const recortes = {
  forcaPraia: { src: "/images/site/recorte-forca-praia.webp", largura: 908, altura: 1100 },
  wallball: { src: "/images/site/recorte-wallball.webp", largura: 618, altura: 1100 },
  afundoHomem: { src: "/images/site/recorte-afundo-homem.webp", largura: 405, altura: 1068 },
  treno: { src: "/images/site/recorte-treno.webp", largura: 803, altura: 1100 },
};

export const galeriaHome: FotoGaleria[] = [
  {
    src: "/images/site/agachamento-coach.jpg",
    alt: "Aluna fazendo agachamento com barra enquanto a coach observa a técnica",
    legenda: "o coach de olho",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/treno-praia.jpg",
    alt: "Aluna empurrando o trenó na orla de São Vicente",
    legenda: "trenó no Hyrox Day",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/corrida-orla.jpg",
    alt: "Alunos correndo na avenida da orla, com árvores e coqueiros",
    legenda: "corrida pela orla",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/halter-yoga-day.jpg",
    alt: "Aluno levantando halter acima da cabeça dentro do box",
    legenda: "halter lá em cima",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/barra-sorriso.jpg",
    alt: "Aluna sorrindo enquanto segura a barra",
    legenda: "sorriso no meio do treino",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/afundo-praia.jpg",
    alt: "Aluno fazendo afundo com halter na orla",
    legenda: "afundo na orla",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/salto-caixa.jpg",
    alt: "Aluna subindo na caixa de salto, com a janela do box ao fundo",
    legenda: "salto na caixa",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/wall-ball-praia.jpg",
    alt: "Duas alunas arremessando a bola de wall ball na orla",
    legenda: "wall ball em dupla",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/barra-fixa.jpg",
    alt: "Aluno na barra fixa dentro do box",
    legenda: "barra fixa",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/afundo-dupla.jpg",
    alt: "Aluna e aluno fazendo afundo com halter lado a lado",
    legenda: "lado a lado",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/barra-fixa-2.jpg",
    alt: "Aluna pendurada na barra fixa",
    legenda: "primeira barra? tem escala",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/levantamento.jpg",
    alt: "Aluna levantando a barra do chão",
    legenda: "levantamento",
    largura: 1067,
    altura: 1600,
  },
];
