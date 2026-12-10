# Redesign do site e limpeza de páginas — 10/12/2026

## O que mudou (branch `redesign-site`)

- **Visual da marca:** amarelo #F8D808 + preto #111111 (antes era #FFC107), concreto #E4E4E4 e o verde-água do
  mural do box. Fontes Anton (títulos) + Archivo (texto) + Permanent Marker só no quadro de horários e na loja.
  Botão reto com sombra dura, fita amarela no topo. Sem cartão arredondado, sem animação em toda seção.
- **Home:** abertura com a galera na orla · "Nunca treinou? Começa por aqui" (medo de começar) · passo a passo
  da semana grátis · modalidades (cross, Hybrid, futevôlei, vôlei de praia) · **quadro de horários** com a grade
  real (`grade` em `src/lib/site.ts`) · **galeria** com 12 fotos reais e ampliação · nota do Google · eventos · blog.
- **Depoimentos falsos removidos** (Mariana, Rafael, Juliana eram de modelo). Fica a nota 4,9 com link para as
  avaliações reais. A API do Places (`/api/google-reviews`) está devolvendo erro: quando voltar, dá pra mostrar
  avaliações de verdade.
- **Textos corrigidos:** horário de funcionamento errado no Contato e no schema (dizia 6h às 22h e sábado 8h às 12h),
  "5.0 no Google" virou 4,9, beach tennis saiu (não tem aula), "CrossFit" fora.
- **Sobre:** história real (2015 CT Workout → 2026 Hybrid), no lugar de texto genérico.
- **Contato:** mapa do Google embutido, horários das aulas, rota.
- **SEO:** título e descrição com Hybrid/Hyrox/futevôlei e "1ª semana grátis", schema com horário certo, data de
  fundação e logo, artigos do blog com imagem e publisher, sitemap sem eventos passados.
- **Performance:** fotos novas em 1.600 px (100–380 KB, sem EXIF/GPS); AdSense carrega depois da página
  (`lazyOnload`, antes travava o carregamento); framer-motion saiu da home, do sobre e dos eventos.

## Projeto: tirar páginas que não servem mais

| Página | Situação | O que fiz | Próximo passo |
|---|---|---|---|
| `/murph` | evento 04/12 passou | fora do menu, do sitemap e do Google (`noindex`) | quando Bia e Ana pagarem a camiseta: redirecionar `/murph` → `/eventos` e apagar página + API `murph` |
| `/bambu` | Treinão 27/11 passou | fora do menu, do sitemap e do Google | redirecionar `/bambu` → `/eventos`; manter `/camisetas-treinao/[token]` e `/entrega/[token]` até entregar tudo |
| `/passe` | Passe do Treinão até 22/12 | já era `noindex` | depois de 23/12: redirecionar para `/` e apagar `passe-treinao` |
| `/aulao-rosa` | já redireciona para `/eventos` | — | apagar `src/app/aulao-rosa/page.tsx`; manter `/aulao-rosa/inscritos` se ainda usar a lista |
| `/#planos` no menu | preço não é público | trocado por "Horários" | — |

Redirecionamento = um item em `redirects()` do `next.config.ts`, como o do Aulão Rosa. Tudo reversível.
Quando apagar, entrar com um resumo de 3 linhas no evento em `src/content/events.ts` (Murph e Treinão ainda não
estão na página de eventos: falta foto boa no acervo).

## Pendente de validação

- Turma menor às 7h e 9h (Context/organization.md, 28/09): se mudou, ajustar `grade.turmasMenores`.
- Sexta do futevôlei: horário do jogo.
