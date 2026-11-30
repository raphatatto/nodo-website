# NODO — Website

@AGENTS.md

NODO é um **Independent Technology Studio**: sites, sistemas, automações e IA sob medida. Direção criativa **Editorial Futurism**. Assinatura: _Creativity meets engineering._

## Como trabalhar

- As solicitações de design atuais da usuária prevalecem sobre decisões visuais anteriores (inclusive Hero The Knot e Selected Work).
- Alterações simples: editar direto o componente de produção. Sem propostas alternativas, playgrounds, abstrações ou arquivos extras.
- Design System sob demanda: consultar só os tokens, componentes e seções de `NODO/README.md` relevantes para a mudança — não é preciso lê-lo inteiro.
- Validação proporcional ao escopo: ajuste pequeno → lint/typecheck do que mudou (ou `npx eslint <arquivos>`); build completo e `npm run check` só para mudanças estruturais ou ao fim de uma etapa.
- Não redesenhar o que não foi pedido. Não fazer commit nem push sem autorização explícita.
- Ao concluir: informar arquivos alterados, o que foi realmente testado e pendências.

## Design System

- `NODO/README.md` — DS v1.1 (Dark Blue Edition). Seções-chave: §02 voz, §05 cores, §06 tipografia, §07 objetos, §08 grid, §09 componentes, §10 motion, §16 qualidade.
- `NODO/tokens.css` / `tokens.json` — importados por `src/app/globals.css`. Mudança de token começa em `NODO/`; não editar `NODO/` sem pedido.
- `docs/ASSETS.md` — registrar origem e licença de todo recurso visual externo antes de usar.

## Stack e comandos

Next.js 16 (App Router, `src/`, Turbopack, `cacheComponents`, `partialPrefetching`) · React 19 · TypeScript strict · Tailwind CSS v4 (CSS-first em `globals.css`) · `lucide-react` · `cn` (`clsx` + `tailwind-merge`). npm (manter `package-lock.json`); Node `>=22 <25`.

```bash
npm run dev        # http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # next typegen + tsc
npm run build      # build de produção
npm run check      # lint + typecheck + format:check
```

## Estrutura

```
src/app/(site)/(home)/     Home (Header overlay sobre o Hero)
src/app/(site)/(pages)/    /work, /work/[slug], /expertise, /studio, /labs, /contact, /privacy
src/app/(internal)/        /design-system — noindex, 404 em produção salvo ENABLE_INTERNAL_ROUTES=true
src/components/ui/         primitivos (Button, Heading, Text, SectionLabel, Tag, campos, Logo)
src/components/layout/     Container, Section, SiteChrome, Header, MobileMenu, Footer, SkipLink
src/components/sections/   seções da Home (hero/, SelectedWork, Expertise, Labs…)
src/components/art/        arte procedural em SVG calculado no servidor (KnotFigure, objects/)
src/components/work/       ProjectCover, ProjectMeta, ProjectLink, ProjectIndex
src/content/               conteúdo (projects, services, studio, labs) — fonte única
src/config/                site.ts (copy, nav, CTA) · briefing.ts (opções do formulário)
src/lib/                   cn, internal, geometry, motion, briefing/
```

## Identidade visual e tokens

- Só cores da Dark Blue Edition (paleta padrão do Tailwind removida). Semânticas: `bg surface fg muted line control accent on-accent accent-hover accent-detail accent-border focus error success`; marca: `carbon graphite steel silver paper white navy navy-hover blue-deep blue-light ink-muted border-light`. Sem verde/neon decorativo.
- Tipografia: `text-hero|h1|h2|h3|body-lg|body|small|label` + `font-display|body|mono`. Não usar `.display/.h1/...` de `NODO/tokens.css`.
- Layout: `px-gutter`, `py-section`, `gap-grid`, `max-w-layout`, `min-h-control`, `grid-editorial`. Motion: `duration-fast|standard|reveal|scene`, `ease-out`.
- Sem hex/valores soltos para cor, tipo ou espaçamento recorrentes; valores artísticos pontuais com comentário.
- Temas por seção: `<Section theme="light | dark | signal">`. Azul é sinal, não fundo de tudo.

## React e Next 16

- Server Components por padrão; `'use client'` só com interatividade real.
- Next 16 difere das versões anteriores: consultar `node_modules/next/dist/docs/` antes de usar APIs do framework.
- Com `cacheComponents`, `dynamicParams` não existe: `/work/[slug]` usa `generateStaticParams` + `notFound()`; leitura de `params` dentro de `<Suspense>`.
- Links só para rotas existentes; rotas planejadas ficam em `site.nav` com `available: false`.
- Metal Human (2026-11-29): no fim do Hero, assume o último quadro do vídeo `metal-bola` (mesmo busto e pose). `hero/HeroFigure.tsx` + `hero/MetalHumanVideo.tsx`: a cabeça acompanha o cursor na horizontal (posição X → quadro do trecho 0–5 s de `metal-human-web.mp4`, começando em 0 = olhar à direita, o mesmo quadro final do vídeo do Hero); toque: loop. Baixa a partir do estágio 2 e só responde no estágio 5. `mix-blend-lighten` funde o preto do vídeo; publica `--look` para os pensamentos.
- Arquitetura (2026-11-30): a Home é a síntese e cada página aprofunda um assunto. Home = Hero · Serviços (`Expertise`, links `/expertise#web|digital-products|automation|intelligence`) · Projetos (`SelectedWork`, 3 projetos) · Sobre (`About`) · Contato (`ContactCta`). Rotas em inglês mantidas: Serviços `/expertise`, Projetos `/work`, Sobre `/studio`, Iniciar um projeto `/contact`; Labs só no Footer (`site.more`). Navbar (`site.nav`): Serviços · Projetos · Sobre + CTA "Iniciar um projeto" em todas as páginas, cápsula de vidro (`rounded-pill`). Footer: NODO · Explore · Conecte-se · Legal. Regra de copy: inglês para identidade (eyebrows, nomes das áreas), português para comunicação (headlines, CTAs, formulários).
- `/contact`: Server Function + `useActionState`, funciona sem JS; entrega via `BRIEFING_WEBHOOK_URL` (payload `schemaVersion: 2`, com `whatsapp`; `value`s estáveis em `config/briefing.ts` para o CRM) — sem ela, responder "recebimento indisponível", nunca simular sucesso. Nada de dados pessoais em log.
- Fundadores (`content/studio.ts` → `founders`) e canais de contato (`site.contact`) são placeholders até a NODO confirmar os dados.

## Acessibilidade e motion

- WCAG 2.2 AA: foco visível, alvo ≥ 44px, labels persistentes, `aria-invalid`/`aria-describedby`, headings semânticos, skip link, `lang="pt-BR"`.
- Tudo utilizável sem JS de animação e sem WebGL. Respeitar `prefers-reduced-motion` e `html[data-motion="reduced"]`. Sem loader bloqueante, scroll hijacking ou cursor obrigatório.
- Ganchos para motion futuro (GSAP/3D): `data-motion-section`, `data-reveal-line`, `data-reveal`, `data-media`, `data-progress`, `data-parallax`, `data-draw`, `data-cursor`, `data-scene-anchor`, `data-scene-fallback`. O h1 do Hero nunca é escondido; motion e Canvas por escopo de seção, nunca singletons globais.

## Dependências e conteúdo

- `threejs-components` 0.0.30 (ISC; embute o Three.js): usado só por `ui/tubes-cursor.tsx` (tubos que seguem o cursor), que **saiu da Hero em 2026-11-29** e hoje não está montado em nenhuma página. Import dinâmico, ~800 KB sem gzip; a Etapa 6 deve reaproveitar esse Three.js em vez de instalar outro (ou remover o pacote se o componente não voltar).
- `aos` 2.3.4 (MIT): animações de entrada com a rolagem, em `layout/ScrollReveal.tsx` (montado no `SiteChrome`). Converte no navegador os ganchos `data-reveal` (`up|down|left|right|fade`), `data-reveal-line` e `data-media` em `data-aos`; o HTML do servidor não tem `data-aos`. Não anima o Hero nem o que já está na tela; desliga com movimento reduzido.
- Não adicionar bibliotecas sem motivo claro. Planejado: GSAP (motion), Three.js/R3F (3D, com fallback estático e import dinâmico).
- Copy em pt-BR; inglês como recurso editorial. Não inventar clientes, cases, métricas ou depoimentos; marcar conceitos e placeholders.
- Hero (2026-11-29): vídeo `metal-bola` **controlado pela rolagem** (esfera → explosão → clarão → túnel de metal → o metal vira o busto do Metal Human), em `src/components/sections/hero/`. Seção de 500svh com o conteúdo preso (`sticky`); o vídeo ocupa 0 → 0,8 da rolagem. Conteúdo casado com cada trecho: 0 proposta de valor (`site.headline`) + CTAs, com véu Carbon de leitura abaixo de 1280px · 1 `site.concept` · 2 projetos em cards de vidro nas bordas · 3 e 4 só o vídeo (manifesto, processo e trilho de capítulos saíram em 2026-11-30) — `HeroCopy` (estágios via `data-hero-stage`) e `HeroChapters` (inline). No último quadro (0,8) o Metal Human interativo assume por cima, no mesmo lugar e pose (`HeroFigure`: caixa posicionada em cqw/cqh sobre o busto do vídeo, escala por eixo medida; véu Carbon cobre o vídeo por baixo), e as 4 áreas aparecem como pensamentos (`HeroThoughts`); depois o Hero se solta e a página desce. Expressões de progresso em `hero/progress.ts` (`ramp`, `span`), sempre inline. `media.ts` (pôster = 1º quadro), `HeroMedia`, `HeroScrub` (progresso → `currentTime`, `data-hero-stage`, `--hero-progress`, `data-hero-scrub` = altura). Sem JS, com movimento reduzido ou Save-Data: uma tela, pôster e estágio 0. Rolagem nativa, sem travar roda/toque/teclado. Origem e licença dos vídeos a confirmar (docs/ASSETS.md).
