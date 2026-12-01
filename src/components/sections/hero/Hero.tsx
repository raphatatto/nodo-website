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
 * Hero, ele se dissolve no preto puro em que Serviços começa (`bg-[#000]` desde 2026-11-30; antes
 * era Carbon e sobrava uma faixa entre as seções — corrigido em 2026-12-01). Valor artístico pontual.
 * Entra junto com o Metal Human; sem progresso fica transparente.
 */
const FADE = { opacity: ramp(0.795, 0.81) } as CSSProperties;

/**
 * Descida do busto (2026-12-01): vídeo e Metal Human descem juntos, sem escalar, para o topo da
 * cabeça não encostar na navbar (no vídeo ela fica a 9% do topo; a navbar ocupa ~9%). O vão que
 * sobra no topo é preto, o mesmo do vídeo, e fica atrás da navbar. Constante desde o 1º quadro:
 * nada anima, então não há troca para "bugar".
 */
const LOWER = { transform: 'translateY(7cqh)' } as CSSProperties;

/*
 * Sem recuo do busto (pedido da usuária, 2026-12-01): ele chegou a diminuir depois da intro
 * (2026-11-30, para não passar por trás da navbar em telas mais largas que 16:9), mas a troca
 * "dava uma leve bugada". Vídeo e Metal Human ficam sempre em escala 1.
 */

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
        <div style={LOWER} className="absolute inset-0 -z-10">
          <HeroMedia />
        </div>

        {/* véu Carbon: no fim da explosão a tela escurece até ficar preta, fundo do Metal Human */}
        <div
          aria-hidden="true"
          data-hero-veil
          style={VEIL}
          className="absolute inset-0 bg-carbon"
        />

        {/* mesma descida do vídeo; o blend fica no grupo (o wrapper com transform isola o filho) */}
        <div style={LOWER} className="pointer-events-none absolute inset-0 z-20 mix-blend-lighten">
          <HeroFigure />
        </div>
        {/* acima do busto (mesmo z, depois no DOM) */}
        <div
          aria-hidden="true"
          style={FADE}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[26%] bg-linear-to-t from-[#000] via-[#000]/70 to-transparent"
        />
        {/*
         * Véu de leitura: no desktop o texto fica só na coluna esquerda, longe do busto, então o
         * véu é um degradê Carbon curto da esquerda (o busto não é escurecido). Abaixo de lg o
         * texto fica sobre o vídeo/busto: degradê de baixo.
         */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-linear-to-t from-[#000]/90 via-carbon/45 to-transparent lg:bg-[linear-gradient(to_right,color-mix(in_oklab,var(--nodo-carbon)_70%,transparent),transparent_32%)]"
        />
        <div className="relative z-30 h-full">
          <HeroCopy />
        </div>
      </div>
    </Section>
  );
}
