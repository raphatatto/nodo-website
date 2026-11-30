import type { CSSProperties } from 'react';
import { site } from '@/config/site';
import { cn } from '@/lib/cn';

/**
 * "Pensamentos" do Metal Human (pedido da usuária, 2026-11-29): logo depois que a figura aparece,
 * as quatro áreas de atuação (`site.services`) surgem em volta da cabeça, como se ele as enxergasse.
 * Continuam o mesmo gesto da transição — nada entra seco:
 * - cada cápsula se materializa do desfoque (blur → nítido, sobe e cresce um pouco), em cascata,
 *   guiada pela rolagem (`--hero-progress`);
 * - linhas finas saem da cabeça e se desenham até cada cápsula (desktop);
 * - depois flutuam devagar (`.hero-thought-float`) e acompanham o olhar: `--look` (−1 esquerda →
 *   +1 direita), definido pelo `MetalHumanVideo` conforme o cursor, desloca cada uma um pouco.
 *
 * Estilos que dependem do progresso são inline (não dependem do CSS global). Vidro igual ao da
 * navbar. Decorativo (`aria-hidden`): as áreas estão no site em texto (Expertise, /expertise).
 * Sem JS / movimento reduzido o Hero tem uma tela só e isto não aparece.
 */

/** Janela de cada cápsula (progresso do Hero) e da linha que a liga à cabeça. */
const thoughtRange = (i: number) => [0.83 + i * 0.025, 0.88 + i * 0.025] as const;
const lineRange = (i: number) => [0.82 + i * 0.025, 0.86 + i * 0.025] as const;

const t = ([from, to]: readonly [number, number]) =>
  `clamp(0, calc((var(--hero-progress, 0) - ${from}) / ${to - from}), 1)`;

/**
 * Posição (centro) de cada cápsula. Desktop: dos dois lados da cabeça (o busto do vídeo ocupa o
 * centro, cabeça entre ~38% e ~62% da largura). Celular: o busto preenche a largura, então as
 * cápsulas ficam numa coluna centrada sobre o peito, com vidro mais escuro (legível sobre o metal).
 */
const PLACES = [
  'left-1/2 top-[64%] md:left-[19%] md:top-[24%]',
  'left-1/2 top-[71.5%] md:left-[15%] md:top-[42%]',
  'left-1/2 top-[79%] md:left-[81%] md:top-[24%]',
  'left-1/2 top-[86.5%] md:left-[85%] md:top-[42%]',
];
/** Mesmos pontos do desktop, em % da tela, para as linhas (viewBox 100×100). */
const DESKTOP_POINTS = [
  { x: 19, y: 24 },
  { x: 15, y: 42 },
  { x: 81, y: 24 },
  { x: 85, y: 42 },
];
/** De onde sai cada linha: lateral da cabeça do lado da cápsula (em % da tela). */
const HEADS = [
  { x: 40, y: 27 },
  { x: 40, y: 33 },
  { x: 60, y: 27 },
  { x: 60, y: 33 },
];
/** Quanto cada cápsula acompanha o olhar (rem): as de fora andam mais. */
const DEPTH = [1.6, 0.9, 0.9, 1.6];

function reveal(i: number): CSSProperties {
  return {
    '--t': t(thoughtRange(i)),
    opacity: 'var(--t)',
    filter: 'blur(calc((1 - var(--t)) * 10px))',
    transform: `translate3d(calc(var(--look, 0) * ${DEPTH[i]}rem), calc((1 - var(--t)) * 1.5rem), 0) scale(calc(0.9 + var(--t) * 0.1))`,
  } as CSSProperties;
}

function draw(i: number): CSSProperties {
  return { strokeDashoffset: `calc(1 - ${t(lineRange(i))})` } as CSSProperties;
}

export function HeroThoughts() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
      {/* linhas da cabeça até cada pensamento (desktop) */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 hidden size-full md:block"
      >
        {DESKTOP_POINTS.map((point, i) => (
          <path
            key={i}
            d={`M${HEADS[i]!.x} ${HEADS[i]!.y} Q ${(HEADS[i]!.x + point.x) / 2} ${Math.min(HEADS[i]!.y, point.y) - 6}, ${point.x} ${point.y}`}
            pathLength={1}
            strokeDasharray={1}
            style={draw(i)}
            className="stroke-paper"
            strokeOpacity={0.22}
            strokeWidth={0.12}
          />
        ))}
      </svg>

      {site.services.map((service, i) => (
        <div
          key={service.index}
          className={cn('absolute -translate-x-1/2 -translate-y-1/2', PLACES[i])}
        >
          <div style={reveal(i)}>
            <div className="hero-thought-float" style={{ animationDelay: `${i * -1.6}s` }}>
              <div className="flex items-center gap-2.5 rounded-pill border border-white/20 bg-carbon/60 py-2 pr-4 pl-3 whitespace-nowrap shadow-[0_0.75rem_2rem_-0.75rem_color-mix(in_srgb,var(--nodo-carbon)_60%,transparent)] backdrop-blur-md md:gap-3 md:bg-white/10 md:py-2.5 md:pr-5 md:pl-4">
                <span className="size-1.5 rounded-pill bg-blue-light shadow-[0_0_0.75rem_var(--nodo-blue-light)]" />
                <span className="font-mono text-label text-silver">{service.index}</span>
                <span className="text-small font-medium text-paper md:text-body">
                  {service.name}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
