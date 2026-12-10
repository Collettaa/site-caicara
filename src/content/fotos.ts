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

export const galeriaHome: FotoGaleria[] = [
  {
    src: "/images/site/agachamento-coach.jpg",
    alt: "Aluna fazendo agachamento com barra enquanto a coach observa a técnica",
    legenda: "Coach de olho na técnica",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/treno-praia.jpg",
    alt: "Aluna empurrando o trenó na orla de São Vicente",
    legenda: "Trenó no Hyrox Day",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/corrida-orla.jpg",
    alt: "Alunos correndo na avenida da orla, com árvores e coqueiros",
    legenda: "Corrida na orla, saindo do box",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/halter-yoga-day.jpg",
    alt: "Aluno levantando halter acima da cabeça dentro do box",
    legenda: "Open 26.2",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/barra-sorriso.jpg",
    alt: "Aluna sorrindo enquanto segura a barra",
    legenda: "Open 26.2",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/afundo-praia.jpg",
    alt: "Aluno fazendo afundo com halter na orla",
    legenda: "Afundo no Hyrox Day",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/salto-caixa.jpg",
    alt: "Aluna subindo na caixa de salto, com a janela do box ao fundo",
    legenda: "Salto na caixa",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/wall-ball-praia.jpg",
    alt: "Duas alunas arremessando a bola de wall ball na orla",
    legenda: "Wall ball em dupla",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/barra-fixa.jpg",
    alt: "Aluno na barra fixa dentro do box",
    legenda: "Barra fixa",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/afundo-dupla.jpg",
    alt: "Aluna e aluno fazendo afundo com halter lado a lado",
    legenda: "Open 26.2, lado a lado",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/barra-fixa-2.jpg",
    alt: "Aluna pendurada na barra fixa",
    legenda: "Primeira barra? Tem escala.",
    largura: 1067,
    altura: 1600,
  },
  {
    src: "/images/site/levantamento.jpg",
    alt: "Aluna levantando a barra do chão",
    legenda: "Levantamento",
    largura: 1067,
    altura: 1600,
  },
];
