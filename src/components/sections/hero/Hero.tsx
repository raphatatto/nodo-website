import type { CSSProperties } from 'react';
import { ramp } from './progress';
import { Section } from '@/components/layout/Section';
import { HeroCopy } from './HeroCopy';
import { HeroFigure } from './HeroFigure';
import { HeroLoader } from './HeroLoader';
import { HeroMedia } from './HeroMedia';

/*
 * 00 — Hero · vídeo que toca sozinho ao carregar (pedido da usuária, 2026-11-30; antes era
 * controlado pela rolagem): esfera explodindo → clarão → túnel de metal → o metal vira o busto
 * do Metal Human. No último quadro o Metal Human interativo assume no mesmo lugar (`HeroFigure`,
 * a cabeça segue o cursor); os cards em volta da cabeça saíram em 2026-11-30. Uma tela de
 * altura; a página rola normalmente. Controle em `HeroPlayer`.
 * - Headline, descrição e CTAs ficam sempre visíveis (acima do vídeo e do busto), sobre um véu
 *   Carbon de leitura.
 * - Sem JS / movimento reduzido / Save-Data / autoplay bloqueado: pôster (1º quadro) e o texto.
 * - Camadas (de baixo para cima): vídeo (`HeroMedia`) → véu Carbon do fim → Metal Human
 *   (`HeroFigure`) → base do busto → véu de leitura → conteúdo (`HeroCopy`).
 * - O Header global (variante `overlay`) ocupa a primeira linha (reservada no `HeroCopy`).
 */
/**
 * Véu Carbon: no último quadro do vídeo (`--hero-progress` 0,8), cobre o vídeo por baixo do
 * Metal Human interativo, que já assumiu por cima no mesmo lugar — sem fantasma do quadro parado. Inline (não depende do
 * CSS global); sem progresso fica transparente.
 */
const VEIL = { opacity: ramp(0.805, 0.82) } as CSSProperties;

/**
 * Base do busto (pedido da usuária, 2026-11-29): em vez de o metal ser cortado reto na borda do
 * Hero, ele se dissolve no Carbon — o mesmo Carbon em que Serviços começa, sem emenda.
 * Entra junto com o Metal Human; sem progresso fica transparente.
 */
const FADE = { opacity: ramp(0.795, 0.81) } as CSSProperties;

/**
 * Recuo do busto (pedido da usuária, 2026-11-30: o boneco passava por trás da navbar). Em telas
 * mais largas que 16:9 o vídeo cobre pela largura e o busto final fica grande demais. Quando o busto
 * já está formado sobre o fundo preto do vídeo (~1,9 s → 3,4 s do `hero5`, 0,37 → 0,66 do
 * progresso), vídeo e Metal Human diminuem JUNTOS até SHRINK, ancorados na base — a troca para o
 * interativo segue exata. O túnel do começo continua de tela cheia. Fora do vídeo encolhido fica
 * preto puro (o mesmo do vídeo, sem emenda) até o véu Carbon do fim cobrir tudo.
 * Sem progresso (sem JS / movimento reduzido): escala 1.
 */
const SHRINK = 0.82;
const ZOOM = {
  transform: `scale(calc(1 - ${ramp(0.37, 0.66)} * ${1 - SHRINK}))`,
  transformOrigin: '50% 100%',
} as CSSProperties;

export function Hero() {
  return (
    <Section
      theme="dark"
      spacing="none"
      data-motion-section="hero"
      aria-labelledby="hero-title"
      className="relative h-svh bg-bg"
    >
      <HeroLoader />
      {/* `container-type: size`: o Metal Human se posiciona em cqw/cqh sobre o busto do vídeo */}
      <div
        style={{ containerType: 'size' }}
        className="relative isolate h-full overflow-hidden bg-[#000]"
      >
        <div style={ZOOM} className="absolute inset-0 -z-10">
          <HeroMedia />
        </div>

        {/* véu Carbon: no fim da explosão a tela escurece até ficar preta, fundo do Metal Human */}
        <div
          aria-hidden="true"
          data-hero-veil
          style={VEIL}
          className="absolute inset-0 bg-carbon"
        />

        {/* mesma escala do vídeo; o blend fica no grupo (o wrapper com transform isola o filho) */}
        <div style={ZOOM} className="pointer-events-none absolute inset-0 z-20 mix-blend-lighten">
          <HeroFigure />
        </div>
        {/* acima do busto (mesmo z, depois no DOM) */}
        <div
          aria-hidden="true"
          style={FADE}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[22%] bg-linear-to-t from-carbon via-carbon/70 to-transparent"
        />
        {/*
         * Véu de leitura: o texto fica sobre o vídeo e, no fim, sobre o busto — degradê Carbon de
         * baixo (descrição e CTAs) e da esquerda (headline) garante o contraste; o centro do busto
         * fica limpo.
         */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-linear-to-t from-carbon/90 via-carbon/45 to-transparent lg:bg-[linear-gradient(to_top,color-mix(in_oklab,var(--nodo-carbon)_85%,transparent),transparent_55%),linear-gradient(to_right,color-mix(in_oklab,var(--nodo-carbon)_70%,transparent),transparent_50%)]"
        />
        <div className="relative z-30 h-full">
          <HeroCopy />
        </div>
      </div>
    </Section>
  );
}
