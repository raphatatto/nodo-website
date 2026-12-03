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
- **Troca Hero ↔ faixa das mãos (2026-12-01, prevalece sobre as notas de Hero/Metal Human abaixo):** as duas seções trocaram de lugar inteiras. Topo da Home = `Tagline` (vídeo das mãos + "Creativity meets engineering.", tema Light, como era; agora com o `HeroLoader`, que espera `data-hero-video-ready` do `LoopVideo priority announce`, e pé dissolvendo no preto dos Serviços). O `Hero` (headline/CTAs do `HeroCopy` + Metal Human do `HeroFigure`, mesmo encaixe) entra por cima de "O que construímos" pela `ScrollStack`, sem o vídeo de transição: o busto já aparece, `MetalHumanVideo` liga dentro de `[data-metal-human]` (respiração em `[data-metal-figure]`), pé dissolvendo no Paper de "Como trabalhamos". O h1 segue no `HeroCopy`. `hero5`, `HeroMedia`, `HeroPlayer` e `progress.ts` ficam guardados sem uso, a pedido da usuária — não apagar.
- Metal Human (2026-11-29): no fim do Hero, assume o último quadro do vídeo do Hero (`hero5`) (mesmo busto e pose). `hero/HeroFigure.tsx` + `hero/MetalHumanVideo.tsx`: a cabeça acompanha o cursor na horizontal (posição X → quadro do trecho 0–5 s de `metal-human-web.mp4`, começando em 0 = olhar à direita, o mesmo quadro final do vídeo do Hero); toque: loop. Vida própria (2026-11-30): com o mouse parado > 2,2 s (ou antes do 1º movimento) a cabeça olha em volta sozinha, e o busto respira (sobe/escala de leve, origem na base). Baixa a partir do estágio 2 (quando o vídeo do Hero começa) e só responde no estágio 5 (fim do vídeo). `mix-blend-lighten` funde o preto do vídeo.
- Arquitetura (2026-11-30): a Home é a síntese e cada página aprofunda um assunto. Home = Hero · Serviços (`Expertise`, links `/expertise#web|digital-products|automation|intelligence`) · Como trabalhamos (`Process`, as 4 etapas de `content/studio.ts` → `process`, CTA `/studio#metodo`; substituiu Projetos em 2026-11-30 porque ainda não há projetos reais) · Sobre (`About`) · Contato (`ContactCta`). Rotas em inglês mantidas: Serviços `/expertise`, Projetos `/work`, Sobre `/studio`, Iniciar um projeto `/contact`; Labs só no Footer (`site.more`). Navbar (`site.nav`): Serviços · Projetos (voltou em 2026-12-02 com o 1º case real, Double A Challenge: `/work` separa Cases de Estudos conceituais; o case é uma apresentação própria (`work/CaseShowcase`: hero com a plataforma em perspectiva, manifesto + fatos, telas sticky que se empilham por área, celulares em leque), ligada quando há `caseStudy.showcase`; sem link público; a NODO fez só a plataforma, não o desafio; prints em `public/projects/double-a-challenge/`, pendentes de subir para o Blob) · Why NODO · Nodo.AI + CTA "Iniciar um projeto" em todas as páginas, barra de vidro (cápsula `rounded-pill` de novo desde 2026-12-02; entre 2026-12-01 e 12-02 foi `rounded-md`). Desde 2026-12-02 (`layout/HeaderBar`): abre com o logo no centro e as opções dos dois lados; ao rolar para baixo (> 80 px) recolhe para só o logo, com transição de largura, e abre ao subir, ao passar o cursor ou com foco no teclado (só md+; laterais `inert` quando recolhida). Footer: NODO · Explore · Conecte-se · Legal. Regra de copy: inglês para identidade (eyebrows, nomes das áreas), português para comunicação (headlines, CTAs, formulários).
- `/contact` (2026-12-02, pedido da usuária: mais simples): formulário em 3 passos, um por vez (`BriefingForm`): 1) o que construir (4 serviços em linhas grandes numeradas + "mais de uma"/"orientação" discretos; clique escolhe e avança; de tempo em tempo uma onda de destaque passa pelas linhas, `[data-hint]` em globals.css, desligada com cursor/foco ou escolha), sem coluna lateral na página, 2) nome + um campo "WhatsApp ou e-mail" (`splitContact` separa em `email`/`whatsapp`), 3) conversa livre opcional e enviar. Obrigatórios: tipo, nome e um canal de retorno; sem empresa, investimento nem caixa de privacidade (vira uma linha de aviso). Sem JS os 3 passos aparecem numa página (`@media (scripting: none)`). Server Function + `useActionState`; entrega via `BRIEFING_WEBHOOK_URL` (payload `schemaVersion: 3`: `email` OU `whatsapp`, `company`/`budget`/`description` podem vir vazios; `value`s estáveis em `config/briefing.ts` para o CRM) — sem ela, responder "recebimento indisponível", nunca simular sucesso. Nada de dados pessoais em log.
- Fundadores (`content/studio.ts` → `founders`) e canais de contato (`site.contact`) são placeholders até a NODO confirmar os dados.

## Acessibilidade e motion

- WCAG 2.2 AA: foco visível, alvo ≥ 44px, labels persistentes, `aria-invalid`/`aria-describedby`, headings semânticos, skip link, `lang="pt-BR"`.
- Tudo utilizável sem JS de animação e sem WebGL. Respeitar `prefers-reduced-motion` (do sistema). Sem botão "Reduzir movimento" no site desde 2026-12-02 (pedido da usuária: ficava salvo no navegador e desligava vídeos/animações sem a pessoa perceber); o script inline do layout apaga a preferência antiga (`nodo-motion`). `html[data-motion="reduced"]` segue suportado no código, mas nada o liga. Sem loader bloqueante, scroll hijacking ou cursor obrigatório.
- Ganchos para motion futuro (GSAP/3D): `data-motion-section`, `data-reveal-line`, `data-reveal`, `data-media`, `data-progress`, `data-parallax`, `data-draw`, `data-cursor`, `data-scene-anchor`, `data-scene-fallback`. O h1 do Hero nunca é escondido; motion e Canvas por escopo de seção, nunca singletons globais.

## Dependências e conteúdo

- `threejs-components` 0.0.30 (ISC; embute o Three.js): usado só por `ui/tubes-cursor.tsx` (tubos que seguem o cursor), que **saiu da Hero em 2026-11-29** e hoje não está montado em nenhuma página. Import dinâmico, ~800 KB sem gzip; a Etapa 6 deve reaproveitar esse Three.js em vez de instalar outro (ou remover o pacote se o componente não voltar).
- `gsap` 3.15 (licença padrão gratuita da GreenSock; ScrollTrigger + SplitText): animações de rolagem em `layout/ScrollMotion.tsx` (montado no `SiteChrome`; substituiu o AOS em 2026-11-30). Dá efeito aos ganchos no navegador: `data-reveal-line` (linha sobe na máscara), `data-reveal` (`up|down|left|right|fade`; `words` = palavras acendem com a rolagem), `data-media` (revelação por clip-path), `data-parallax="<%>"`, `data-draw`, `data-progress-fill="<0–1>"`. O HTML do servidor não tem estado escondido; não anima o Hero nem o que já está na tela; desliga com movimento reduzido. Rolagem nativa (sem Lenis/scroll hijacking).
- `motion` 14 (MIT): usado só por `ui/backgrounds-topography.tsx` (fundo topográfico animado da seção Sobre, Animate UI; WebGL com fallback Canvas 2D, segue o cursor, pausa fora da tela e com movimento reduzido). Utilitários de movimento reduzido/aba visível em `lib/motion-hooks.tsx` (no lugar de `@animate-ui/react`, licença a confirmar em docs/ASSETS.md).
- **Atualização 2026-12-02 (pedido da usuária):** a `ScrollStack` saiu da Home. Depois da entrada de "O que construímos" sobre a faixa das mãos (`hero-cover`, mantida), a rolagem é normal: o Hero do robô vem logo abaixo, no fluxo, sem cortina nem seção presa. O componente e as regras `.scroll-stack` ficam guardados sem uso; o `ScrollUncover` (Como trabalhamos → Sobre) segue na Home. O texto abaixo descreve o que a `ScrollStack` fazia.
- Pilha de telas (2026-12-01, pedido da usuária, mecanismo estudado em darkroom.engineering): na Home, `layout/ScrollStack` faz "O que construímos" (`Expertise`) parar pela base e a faixa "Creativity meets engineering." (`Tagline`) subir por cima em tela cheia, revelada por cortina de `clip-path` presa à rolagem (meia tela subindo, meia parada). Só CSS de rolagem (`view-timeline`, regras `.scroll-stack` em globals.css); o JS só mede a altura. Sem suporte (Firefox), sem JS ou com movimento reduzido: fluxo normal. No modo pilha, `TaglineMotion` usa o trilho como gatilho e não esconde o vídeo. O inverso, `layout/ScrollUncover` (só sticky, sem JS): "Como trabalhamos" (claro) sai de cima de "Sobre" (escuro), que fica parado no topo; as entradas do `ScrollMotion` dentro do Sobre usam `at()` para só tocarem depois de descobertas. Emendas entre seções se dissolvem por degradê (Hero → preto dos Serviços, faixa → Paper, Sobre → preto do Contato, Contato → Carbon do Footer). Como trabalhamos (`Process`, 2026-12-01, pedido da usuária): rolagem lateral só em CSS (`.process-rail`): a seção fica presa na tela e a `view-timeline` anima `--p` (etapa atual); número atual gigante, o próximo pequeno ao lado em segundo plano; sem suporte/movimento reduzido, grade de 4 etapas (`ProcessMotion` saiu). Em CSS próprio, não use `var(--page-gutter)`/`var(--layout-max)` nem `--spacing-*`/`--container-*`: o Tailwind troca pelos nomes do `@theme inline reference`, que não existem na página (fica vazio) — prefira as classes no JSX (ex.: `Container`). Contato da Home (`<ContactCta handshake />`, 2026-12-01): fundo preto puro e a imagem do aperto de mão ao lado (Blob `/images/contact/handshake.png`), com entrada suave (fade, `HandshakeReveal`) e animação CSS `.handshake` (chacoalhada amortecida a cada 7 s + faixa de luz azul em `mix-blend-multiply`); nas páginas internas o `ContactCta` segue Navy com a FIG. 007.
- Mídia (2026-12-01, pedido da usuária): vídeos e imagens usados pelo site ficam no Vercel Blob (store pública `nodo-website-blob`), não em `public/`. Referenciar com `media('/caminho')` de `src/lib/media.ts` (mesmo caminho que tinham em `public/`); `next.config.ts` libera o host no next/image; vídeos que viram textura WebGL precisam de `crossOrigin="anonymous"`. Subir arquivo: `vercel blob put` (token de escrita só no ambiente development, via `vercel env pull .env.local`). Originais/arquivos sem uso seguem em `public/`.
- Não adicionar bibliotecas sem motivo claro. Planejado: Three.js/R3F (3D, com fallback estático e import dinâmico).
- Copy em pt-BR; inglês como recurso editorial. Não inventar clientes, cases, métricas ou depoimentos; marcar conceitos e placeholders.
- Hero (2026-11-29; refeito em 2026-11-30): vídeo `hero5` (`public/images/hero/hero5-web.mp4`, 3,5 s — cópia otimizada de `public/videos/hero5.mp4` a partir de 0,6 s (começa no túnel com o rosto se formando): ao trocar o original, regerar a cópia, o pôster e o encaixe do `HeroFigure`, ver `media.ts`) **toca sozinho ao carregar** — sem depender da rolagem (pedido da usuária) — depois do loader `HeroLoader` (2026-12-01, pedido da usuária, exceção à regra de loader: "odon" → as letras trocam de lugar → "nodo."; sai quando os dois vídeos estão baixados — `data-hero-video-ready`/`data-hero-figure-ready` via `hero/buffered.ts` — ou em 10 s; só CSS: some em 12 s; sem JS/movimento reduzido não aparece; marca `data-hero-loaded` e o vídeo toca) — em `src/components/sections/hero/`: túnel de metal → fitas → o metal vira o busto do Metal Human. Seção de uma tela (`h-svh`), rolagem normal. Headline, descrição e CTAs (`HeroCopy`) ficam sempre visíveis, acima do vídeo e do busto, sobre um véu Carbon de leitura (não há mais estágios de texto nem cards de projetos). Sem cards/pensamentos em volta da cabeça (saíram em 2026-11-30). `HeroPlayer` (autoplay mudo) publica `--hero-progress` (0 → 0,8 acompanha o vídeo; depois 0,8 → 1 em 2 s) e `data-hero-stage` (2 ao começar: o Metal Human baixa; 5 no fim: ele responde ao cursor). O busto **não encolhe** depois da intro (2026-12-01, pedido da usuária: o recuo de 82% que existia — `ZOOM`/`SHRINK` — dava uma leve bugada na troca); para a cabeça não encostar na navbar, vídeo e Metal Human **descem 7cqh juntos** (`LOWER` em `Hero.tsx`, constante desde o 1º quadro, nada anima) e o vídeo é enquadrado perto do topo (`FOCUS_Y` = 0,15 em `media.ts`; em telas mais largas que 16:9 o corte vai para os ombros, não para a cabeça). `FOCUS_Y` entra no `top` do `HeroFigure` e na distorção do mouse (`VideoDistortion`): ao mudar um, mude os três. Sem estações em volta da cabeça (as 4 vertentes em arco, `HeroStations`, saíram em 2026-12-01 a pedido da usuária) e **nada de texto por cima do busto**: no desktop (lg+) etiqueta, headline, descrição e CTAs ficam empilhados numa coluna estreita à esquerda (`HeroCopy`) e o véu de leitura é só um degradê curto da esquerda; abaixo de lg o texto segue sobre o vídeo, com véu de baixo. Rastro do mouse: `layout/MouseTrail` (fita iridescente, site todo) e `hero/VideoDistortion` (borrão sobre os vídeos), ambos sobre `lib/screen-paint` (porta do ScreenPaint do lusion.co). No último quadro o Metal Human interativo assume por cima, no mesmo lugar e pose (`HeroFigure`: caixa em cqw/cqh sobre o busto do vídeo, escala por eixo medida; véu Carbon cobre o vídeo por baixo). Expressões de progresso em `hero/progress.ts` (`ramp`, `span`), sempre inline. `media.ts` (pôster = 1º quadro), `HeroMedia`. Sem JS, com movimento reduzido ou autoplay bloqueado: pôster e texto. Save-Data **não** desliga vídeo nem loader (2026-12-02, pedido da usuária: o Edge manda `saveData` mesmo em fibra e o topo ficava parado). Origem e licença dos vídeos a confirmar (docs/ASSETS.md).
