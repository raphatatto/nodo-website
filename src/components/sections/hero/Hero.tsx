import type { CSSProperties } from 'react';
import { ramp } from './progress';
import { Section } from '@/components/layout/Section';
import { HeroChapters } from './HeroChapters';
import { HeroCopy } from './HeroCopy';
import { HeroFigure } from './HeroFigure';
import { HeroMedia } from './HeroMedia';
import { HeroThoughts } from './HeroThoughts';

/*
 * 00 — Hero · esfera que explode com a rolagem (substitui o loop das mãos a pedido, 2026-11-29).
 * A seção é mais alta que a tela e o conteúdo fica preso (`sticky`): rolar não desce a página,
 * avança o vídeo (esfera → explosão → clarão → túnel de metal → o metal vira o busto do Metal
 * Human) e o conteúdo de cada trecho. No último quadro, o Metal Human interativo assume no mesmo
 * lugar (`HeroFigure`, a cabeça segue o cursor) com as áreas como pensamentos; depois o Hero se
 * solta e a página desce para Serviços. Controle em `HeroScrub`.
 * - Sem JS / movimento reduzido / Save-Data: uma tela de altura, pôster (esfera fechada) e o texto
 *   inicial — nada fica preso nem escondido.
 * - Camadas (de baixo para cima): vídeo (`HeroMedia`) → véu Carbon → conteúdo (`HeroCopy`) →
 *   cards de projetos (`HeroChapters`) → Metal Human (`HeroFigure`) → pensamentos.
 * - O Header global (variante `overlay`) ocupa a primeira linha (reservada no `HeroCopy`).
 * - Sem `overflow-hidden` na seção: ele quebraria o `sticky` (o recorte fica na camada presa).
 */
/**
 * Véu Carbon: no último quadro do vídeo (0,8), cobre o vídeo por baixo do Metal Human interativo,
 * que já assumiu por cima no mesmo lugar — sem fantasma do quadro parado. Inline (não depende do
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
 * Véu de leitura (2026-11-30): abaixo de 1280px o texto do estágio 0 fica sobre a esfera (no
 * celular ela ocupa a tela toda) — um degradê Carbon por baixo garante a leitura da proposta de
 * valor. Em telas largas o texto já fica ao lado da esfera.
 * Some assim que a rolagem começa (o vídeo fica limpo). Sem progresso (sem JS / movimento
 * reduzido) fica visível, que é quando só existe o estágio 0.
 */
const SCRIM = { opacity: `calc(1 - ${ramp(0.02, 0.1)})` } as CSSProperties;

export function Hero() {
  return (
    <Section
      theme="dark"
      spacing="none"
      data-motion-section="hero"
      aria-labelledby="hero-title"
      className="relative h-svh bg-bg data-hero-scrub:h-[500svh]"
    >
      {/* `container-type: size`: o Metal Human se posiciona em cqw/cqh sobre o busto do vídeo */}
      <div style={{ containerType: 'size' }} className="sticky top-0 isolate h-svh overflow-hidden">
        <HeroMedia />

        {/* véu Carbon: no fim da explosão a tela escurece até ficar preta, fundo do Metal Human */}
        <div
          aria-hidden="true"
          data-hero-veil
          style={VEIL}
          className="absolute inset-0 bg-carbon"
        />

        <div
          aria-hidden="true"
          style={SCRIM}
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-carbon/90 via-carbon/55 to-carbon/10 xl:hidden"
        />

        <div className="relative z-10 h-full">
          <HeroCopy />
        </div>

        <HeroChapters />

        <HeroFigure />
        {/* acima do busto (mesmo z, depois no DOM), abaixo dos pensamentos (z-30) */}
        <div
          aria-hidden="true"
          style={FADE}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[22%] bg-linear-to-t from-carbon via-carbon/70 to-transparent"
        />
        <HeroThoughts />
      </div>
    </Section>
  );
}
