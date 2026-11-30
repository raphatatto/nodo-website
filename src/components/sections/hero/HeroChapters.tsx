import type { CSSProperties } from 'react';
import { projects, statusLabel } from '@/content/projects';
import { ProjectCover } from '@/components/work/ProjectCover';
import { cn } from '@/lib/cn';
import { span } from './progress';

/**
 * O que acompanha a rolagem do vídeo do Hero (pedido da usuária, 2026-11-29), para a transição
 * longa não ficar vazia: na explosão (0,30 → 0,43), projetos em cards de vidro nas bordas, um a
 * um, sem cobrir o centro. (A headline e "Everything is connected." ficam no `HeroCopy`.)
 * Reestruturação de 2026-11-30: o processo e o trilho de capítulos saíram — o processo vive em
 * /studio, e o Hero fica só com imagem, proposta de valor e projetos.
 *
 * Tudo por opacidade/transform inline a partir de `--hero-progress` (`progress.ts`). Copy e
 * projetos do próprio site. Decorativo (`aria-hidden`): o mesmo conteúdo está nas seções e
 * páginas do site. Sem JS / movimento reduzido nada aparece.
 */

const glass =
  'rounded-md border border-white/20 bg-white/10 shadow-[0_1rem_2.5rem_-1rem_color-mix(in_srgb,var(--nodo-carbon)_60%,transparent)] backdrop-blur-md';

/**
 * Cards de projeto: posição nas bordas e janela de cada um (entram em cascata e saem juntos).
 */
const PROJECT_PLACES = [
  'left-gutter top-[20%] md:top-[18%]',
  'right-gutter top-[34%] md:top-[22%]',
  'left-gutter top-[48%] md:top-[56%]',
  'right-gutter top-[62%] md:top-[60%]',
];
const projectWindow = (i: number) => [0.3 + i * 0.022, 0.43] as const;

function appear(opacity: string, rise = '1.25rem'): CSSProperties {
  return {
    '--o': opacity,
    opacity: 'var(--o)',
    filter: 'blur(calc((1 - var(--o)) * 8px))',
    transform: `translate3d(0, calc((1 - var(--o)) * ${rise}), 0)`,
  } as CSSProperties;
}

export function HeroChapters() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
      {/* explosão — projetos */}
      <p
        style={appear(span(0.3, 0.43))}
        className="absolute top-[11%] left-gutter font-mono text-label text-silver uppercase md:top-[12%]"
      >
        Selected Work — {String(projects.length).padStart(2, '0')}
      </p>
      {projects.slice(0, 4).map((project, i) => {
        const [from, to] = projectWindow(i);
        return (
          <div
            key={project.slug}
            style={appear(span(from, to))}
            className={cn('absolute w-[min(44vw,20rem)]', PROJECT_PLACES[i])}
          >
            <div className={cn(glass, 'p-2 md:p-2.5')}>
              <ProjectCover
                project={project}
                ratio="16/10"
                sizes="(min-width: 768px) 20rem, 44vw"
                className="rounded-sm"
              />
              <div className="flex flex-col gap-1 px-1 pt-2.5 pb-0.5 text-paper">
                <span className="truncate font-display text-small font-bold md:text-body">
                  {project.title}
                </span>
                <span className="hidden truncate font-mono text-label text-silver uppercase md:block">
                  {project.service} · {statusLabel[project.status]}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
