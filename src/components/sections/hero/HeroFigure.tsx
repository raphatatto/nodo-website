import type { CSSProperties } from 'react';
import Image from 'next/image';
import { MetalHumanVideo } from './MetalHumanVideo';
import { ramp } from './progress';

/**
 * Metal Human interativo (pedido da usuária, 2026-11-29). O vídeo do Hero (`metal-bola`) termina
 * no busto do Metal Human; neste ponto o vídeo interativo assume POR CIMA, no mesmo lugar, tamanho
 * e pose (o 1º quadro dele é o mesmo busto olhando à direita) — a troca não aparece. Daí a cabeça
 * acompanha o cursor na horizontal (`MetalHumanVideo`). Depois o Hero se solta e tudo sobe.
 *
 * Encaixe (medido nos dois vídeos): o vídeo do Hero cobre a tela (object-cover, centro), escala
 * k = max(100cqw/1280, 100cqh/720) por pixel. No último quadro, o topo da cabeça está em y=131 e
 * o centro do crânio em x=650 (de 1280×720); no vídeo interativo (1100×1082), em y=292 e x=561.
 * O busto do vídeo do Hero saiu um pouco esticado na horizontal, então a escala é separada por
 * eixo (medida na tela, crânio e pescoço): x 0,811 · y 0,778 do pixel do vídeo do Hero. Caixa =
 * 1100×1082 nessas escalas, posicionada para topo da cabeça e centro do crânio coincidirem.
 * `cq*` = a camada presa do Hero (`container-type: size`).
 *
 * Entra por opacidade em 0,795 → 0,81 da rolagem (o vídeo do Hero já está no último quadro; o
 * véu Carbon cobre o vídeo logo depois). `mix-blend-lighten`: o preto puro do vídeo some. Inline
 * (não depende do CSS global). Decorativo (`aria-hidden`).
 */
const FIT = {
  '--k': 'max(100cqw / 1280, 100cqh / 720)',
  '--mx': 'calc(var(--k) * 0.811)',
  '--my': 'calc(var(--k) * 0.778)',
  left: 'calc(50cqw + 10 * var(--k) - 561 * var(--mx))',
  top: 'calc(50cqh - 229 * var(--k) - 292 * var(--my))',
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
      className="pointer-events-none absolute z-20 mix-blend-lighten"
    >
      <Image
        src="/images/hero/metal-human-poster.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-fill"
      />
      <MetalHumanVideo src="/images/hero/metal-human-web.mp4" />
    </div>
  );
}
