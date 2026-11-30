import type { CSSProperties } from 'react';
import { process } from '@/content/studio';
import { projects, statusLabel } from '@/content/projects';
import { ProjectCover } from '@/components/work/ProjectCover';
import { cn } from '@/lib/cn';
import { span } from './progress';

/**
 * O que acompanha a rolagem do vídeo do Hero (pedido da usuária, 2026-11-29), para a transição
 * longa não ficar vazia — cada bloco casa com um trecho do vídeo:
 * - explosão (0,30 → 0,43): projetos em cards de vidro nas bordas, um a um, sem cobrir o centro;
 * - formação do Metal Human (0,57 → 0,70): "From idea to impact." e as 4 etapas do processo;
 * - trilho de capítulos à direita (desktop): onde a pessoa está na história.
 * (A headline, "Everything is connected." e o manifesto ficam no `HeroCopy`.)
 *
 * Tudo por opacidade/transform inline a partir de `--hero-progress` (`progress.ts`). Copy e
 * projetos do próprio site. Decorativo (`aria-hidden`): o mesmo conteúdo está nas seções e
 * páginas do site. Sem JS / movimento reduzido nada aparece.
 */

const glass =
  'rounded-md border border-white/20 bg-white/10 shadow-[0_1rem_2.5rem_-1rem_color-mix(in_srgb,var(--nodo-carbon)_60%,transparent)] backdrop-blur-md';

/**
 * Cards de projeto: posição nas bordas (os da direita abrem espaço para o trilho no desktop) e
 * janela de cada um (entram em cascata e saem juntos).
 */
const PROJECT_PLACES = [
  'left-gutter top-[20%] md:top-[18%]',
  'right-gutter top-[34%] md:top-[22%] lg:right-[calc(var(--spacing-gutter)+10rem)]',
  'left-gutter top-[48%] md:top-[56%]',
  'right-gutter top-[62%] md:top-[60%] lg:right-[calc(var(--spacing-gutter)+10rem)]',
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

/** Capítulos do trilho (início de cada um no progresso do Hero). */
const CHAPTERS = [
  { label: 'Intro', at: 0 },
  { label: 'Connected', at: 0.17 },
  { label: 'Projetos', at: 0.3 },
  { label: 'Manifesto', at: 0.44 },
  { label: 'Processo', at: 0.57 },
];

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
              <div className="flex items-baseline justify-between gap-2 px-1 pt-2.5 pb-0.5 text-paper">
                <span className="truncate font-display text-small font-bold md:text-body">
                  {project.title}
                </span>
                <span className="hidden shrink-0 font-mono text-label text-silver uppercase md:inline">
                  {project.service} · {statusLabel[project.status]}
                </span>
              </div>
            </div>
          </div>
        );
      })}

      {/* formação do Metal Human — processo */}
      <div style={appear(span(0.57, 0.7))} className="absolute inset-x-0 bottom-0 pb-10 lg:pb-12">
        <div className="mx-auto flex w-full max-w-layout flex-col gap-5 px-gutter text-paper">
          <p className="font-display text-h2 font-bold">
            {process.headline.replace(/\.$/, '')}
            <span className="text-blue-light">.</span>
          </p>
          <ol className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-label uppercase">
            {process.steps.map((step, i) => (
              <li
                key={step.index}
                style={appear(span(0.585 + i * 0.02, 0.7), '0.5rem')}
                className="flex items-center gap-2"
              >
                <span className="text-silver">{step.index}</span>
                <span>{step.name}</span>
                {i < process.steps.length - 1 ? (
                  <span className="ml-4 h-px w-8 bg-paper/30" />
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* trilho de capítulos (desktop): a linha enche com a rolagem; capítulos alcançados acendem.
          Some na passagem para o Metal Human (0,77 → 0,8), quando os pensamentos ocupam as laterais. */}
      <div
        style={{ opacity: span(0, 0.8, 0.03) }}
        className="absolute top-1/2 right-gutter hidden -translate-y-1/2 items-stretch gap-4 lg:flex"
      >
        <ol className="flex flex-col gap-5 py-1 text-right font-mono text-label uppercase">
          {CHAPTERS.map((chapter, i) => (
            <li
              key={chapter.label}
              style={{
                opacity: `calc(0.35 + 0.65 * ${span(chapter.at, CHAPTERS[i + 1]?.at ?? 1.01, 0.01)})`,
              }}
              className="text-paper"
            >
              {String(i).padStart(2, '0')} {chapter.label}
            </li>
          ))}
        </ol>
        <span className="relative w-px bg-paper/20">
          <span
            style={{ transform: 'scaleY(calc(var(--hero-progress, 0) / 0.8))' }}
            className="absolute inset-0 origin-top bg-paper"
          />
        </span>
      </div>
    </div>
  );
}
