import { projects, type Project } from '@/content/projects';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Tag } from '@/components/ui/Tag';
import { ProjectCover } from '@/components/work/ProjectCover';
import { ProjectLink } from '@/components/work/ProjectLink';
import { ProjectMeta } from '@/components/work/ProjectMeta';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

/** Projetos em destaque na Home. */
const featured = projects.slice(0, 3);

/*
 * 03 — Projetos · "Ideias transformadas em soluções." — seleção de 3 projetos (reestruturação
 * de 2026-11-30); o portfólio completo fica em /work. "Full Width Showcase": um projeto por tela, imagem em grande
 * escala alternando o lado; do outro, índice gigante + título + meta numa coluna sticky (CSS).
 * 1ª capa sem carregamento prioritário (fora da dobra; o LCP é o Hero).
 * Escala compacta (pedido da usuária, 2026-11-30): mesma medida de título e respiro de Serviços.
 */

function Showcase({ project, i }: { project: Project; i: number }) {
  const total = String(featured.length).padStart(2, '0');
  const imageRight = i % 2 === 1;
  const portrait = project.cover.height > project.cover.width;

  return (
    <li className="border-t border-line">
      <ProjectLink project={project}>
        <div className="grid-editorial gap-y-8 py-10 lg:items-start lg:py-14">
          {/* imagem */}
          <div
            className={cn(
              'col-span-full',
              portrait ? 'lg:col-span-4' : 'lg:col-span-7',
              imageRight ? 'lg:order-2 lg:col-start-6' : 'lg:order-1',
              imageRight && portrait && 'lg:col-start-9',
            )}
          >
            <ProjectCover
              project={project}
              ratio={portrait ? '4/5' : '16/10'}
              position={project.slug === 'connected-operations' ? '50% 40%' : '50% 45%'}
              sizes={
                portrait ? '(min-width: 1024px) 34vw, 100vw' : '(min-width: 1024px) 56vw, 100vw'
              }
            />
          </div>

          {/* texto sticky */}
          <div
            className={cn(
              'col-span-full flex flex-col gap-4 lg:sticky lg:top-24',
              portrait ? 'lg:col-span-6' : 'lg:col-span-4',
              imageRight ? 'lg:order-1 lg:col-start-1' : 'lg:order-2',
              !imageRight && (portrait ? 'lg:col-start-6' : 'lg:col-start-9'),
            )}
          >
            <p
              aria-hidden="true"
              className="font-display text-[clamp(3rem,6vw,6rem)] leading-[0.8] font-bold tracking-[-0.06em] text-navy"
            >
              {project.index}
            </p>
            <h3 className="font-display text-h3 font-bold">{project.title}</h3>
            <p className="max-w-md text-body text-muted">{project.summary}</p>
            <ProjectMeta project={project} withIndex={false} />
            <ul className="flex flex-wrap gap-2">
              {project.disciplines.map((d) => (
                <li key={d}>
                  <Tag>{d}</Tag>
                </li>
              ))}
            </ul>
            {/* progresso editorial — M05 (ScrollTrigger) na Etapa 5 */}
            <div
              data-progress
              className="mt-2 flex items-center gap-3 font-mono text-label text-muted"
              aria-hidden="true"
            >
              <span>{project.index}</span>
              <span className="relative h-px w-24 bg-line">
                <span
                  className="absolute inset-y-0 left-0 bg-navy"
                  style={{ width: `${((i + 1) / featured.length) * 100}%` }}
                />
              </span>
              <span>{total}</span>
            </div>
          </div>
        </div>
      </ProjectLink>
    </li>
  );
}

export function SelectedWork() {
  return (
    <Section
      id="work"
      theme="light"
      data-motion-section="work"
      aria-labelledby="work-title"
      className="lg:py-20"
    >
      <Container>
        <header className="flex flex-col gap-5 pb-10 lg:pb-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionLabel index="03">Selected Work</SectionLabel>
            <p className="font-mono text-label text-muted uppercase">Estudos conceituais da NODO</p>
          </div>
          <h2
            id="work-title"
            className="font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.055em]"
          >
            <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
              <span data-reveal-line className="block">
                Ideias transformadas
              </span>
            </span>{' '}
            <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
              <span data-reveal-line className="block">
                em soluções<span className="text-navy">.</span>
              </span>
            </span>
          </h2>
          <p data-reveal="up" className="max-w-xl text-body text-muted">
            Uma seleção de estudos que mostram como transformamos necessidades em produtos, sites,
            automações e inteligência artificial. Os projetos atuais são conceitos desenvolvidos
            pela NODO — sem clientes ou resultados declarados.
          </p>
        </header>

        <ol className="border-b border-line">
          {featured.map((project, i) => (
            <Showcase key={project.slug} project={project} i={i} />
          ))}
        </ol>

        <Button href="/work" variant="outline" arrow className="mt-8">
          Explorar projetos
        </Button>
      </Container>
    </Section>
  );
}
