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
- `/contact`: Server Function + `useActionState`, funciona sem JS; entrega via `BRIEFING_WEBHOOK_URL` — sem ela, responder "recebimento indisponível", nunca simular sucesso. Nada de dados pessoais em log.

## Acessibilidade e motion

- WCAG 2.2 AA: foco visível, alvo ≥ 44px, labels persistentes, `aria-invalid`/`aria-describedby`, headings semânticos, skip link, `lang="pt-BR"`.
- Tudo utilizável sem JS de animação e sem WebGL. Respeitar `prefers-reduced-motion` e `html[data-motion="reduced"]`. Sem loader bloqueante, scroll hijacking ou cursor obrigatório.
- Ganchos para motion futuro (GSAP/3D): `data-motion-section`, `data-reveal-line`, `data-reveal`, `data-media`, `data-progress`, `data-parallax`, `data-draw`, `data-cursor`, `data-scene-anchor`, `data-scene-fallback`. O h1 do Hero nunca é escondido; motion e Canvas por escopo de seção, nunca singletons globais.

## Dependências e conteúdo

- `threejs-components` 0.0.30 (ISC; embute o Three.js): só para `ui/tubes-cursor.tsx` (tubos azuis seguindo o cursor na Hero). Import dinâmico, ~800 KB sem gzip, só com mouse e sem movimento reduzido; a Etapa 6 deve reaproveitar esse Three.js em vez de instalar outro.
- `aos` 2.3.4 (MIT): animações de entrada com a rolagem, em `layout/ScrollReveal.tsx` (montado no `SiteChrome`). Converte no navegador os ganchos `data-reveal` (`up|down|left|right|fade`), `data-reveal-line` e `data-media` em `data-aos`; o HTML do servidor não tem `data-aos`. Não anima o Hero nem o que já está na tela; desliga com movimento reduzido.
- Não adicionar bibliotecas sem motivo claro. Planejado: GSAP (motion), Three.js/R3F (3D, com fallback estático e import dinâmico).
- Copy em pt-BR; inglês como recurso editorial. Não inventar clientes, cases, métricas ou depoimentos; marcar conceitos e placeholders.
- Hero (2026-11-28): vídeo em loop em tela cheia (mãos de mármore que se aproximam e tocam; o fim emenda no começo) com a headline por cima, em `src/components/sections/hero/` — `media.ts` (pôster = 1º quadro do vídeo, vídeo e ponto focal), `HeroMedia` (camadas `data-hero-media` → pôster + `HeroVideo`, que toca sozinho em loop, mudo, e pausa fora da tela; fora sem JS, com movimento reduzido ou Save-Data; `data-hero-shade` = gradientes de legibilidade), `HeroCopy` (conteúdo) e `TubesCursor` (ui/tubes-cursor.tsx: tubos azuis que seguem o cursor) — só com mouse/trackpad e sem movimento reduzido. Origem e licença das imagens de referência a confirmar (docs/ASSETS.md).
