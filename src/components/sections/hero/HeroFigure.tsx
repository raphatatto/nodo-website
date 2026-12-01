import type { CSSProperties } from 'react';
import Image from 'next/image';
import { media } from '@/lib/media';
import { MetalHumanVideo } from './MetalHumanVideo';
import { FOCUS_Y } from './media';
import { ramp } from './progress';
import { VideoDistortion } from './VideoDistortion';

/**
 * Metal Human interativo (pedido da usuária, 2026-11-29). O vídeo do Hero (`hero5`; antes `metal-bola`) termina
 * no busto do Metal Human; neste ponto o vídeo interativo assume POR CIMA, no mesmo lugar, tamanho
 * e pose (o 1º quadro dele é o mesmo busto olhando à direita) — a troca não aparece. Daí a cabeça
 * acompanha o cursor na horizontal (`MetalHumanVideo`). A página rola normalmente.
 *
 * Encaixe (medido nos dois vídeos): o vídeo do Hero cobre a tela (object-cover, centro), escala
 * k = max(100cqw/1280, 100cqh/720) por pixel. No último quadro do `hero5` atual (2026-11-30), o
 * topo da cabeça está em y=66 e o centro do crânio em x=641 (de 1280×720); no vídeo interativo
 * (1100×1082), em y=292 e x=561. Escala separada por eixo (pixel do interativo → pixel do vídeo do
 * Hero), medida pelo crânio, pescoço e ombros: x 0,877 · y 0,832. Caixa = 1100×1082 nessas
 * escalas, posicionada para topo da cabeça e centro do crânio coincidirem. (Com o `metal-bola` /
 * 1º `hero5` eram topo 131, centro 650, escalas 0,811 · 0,778.)
 * `cq*` = a camada presa do Hero (`container-type: size`).
 *
 * Entra por opacidade em 0,795 → 0,81 do `--hero-progress` (o vídeo do Hero já está no último quadro; o
 * véu Carbon cobre o vídeo logo depois). `mix-blend-lighten`: o preto puro do vídeo some. Inline
 * (não depende do CSS global). Decorativo (`aria-hidden`).
 */
const FIT = {
  '--k': 'max(100cqw / 1280, 100cqh / 720)',
  '--mx': 'calc(var(--k) * 0.877)',
  '--my': 'calc(var(--k) * 0.832)',
  left: 'calc(50cqw + 1 * var(--k) - 561 * var(--mx))',
  // linha v do vídeo → (100cqh - 720k) * FOCUS_Y + v * k; v = 66 (topo da cabeça)
  top: `calc((100cqh - 720 * var(--k)) * ${FOCUS_Y} + 66 * var(--k) - 292 * var(--my))`,
  width: 'calc(1100 * var(--mx))',
  height: 'calc(1082 * var(--my))',
  opacity: ramp(0.795, 0.81),
} as CSSProperties;

export function HeroFigure() {
  return (
    <div
      aria-hidden="true"
      data-hero-figure
      style={FIT}
      data-cursor
      className="pointer-events-none absolute z-20 origin-bottom mix-blend-lighten will-change-transform"
    >
      <Image
        src={media('/images/hero/metal-human-poster.jpg')}
        alt=""
        fill
        sizes="100vw"
        className="object-fill"
      />
      <MetalHumanVideo src={media('/images/hero/metal-human-web.mp4')} />
      <VideoDistortion fit="fill" />
    </div>
  );
}
