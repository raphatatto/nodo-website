import type { Metadata } from 'next';
import { projects } from '@/content/projects';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ContactCta } from '@/components/sections/ContactCta';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ProjectCover } from '@/components/work/ProjectCover';
import { ProjectIndex } from '@/components/work/ProjectIndex';
import { ProjectLink } from '@/components/work/ProjectLink';
import { ProjectMeta } from '@/components/work/ProjectMeta';
import { cn } from '@/lib/cn';
import { ArrowUpRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Projetos',
  description:
    'Portfólio da WIDOO: cases e estudos em sites, sistemas, automação e inteligência artificial, com o contexto, o desafio e a solução de cada projeto.',
};

/*
 * /work (Projetos) — masthead Carbon → cases reais em destaque (capa grande) → estudos
 * conceituais em índice tipográfico (Creative Index) → CTA. Cases e estudos ficam em seções
 * separadas para nunca confundir um conceito com um projeto de cliente (2026-12-02, com a
 * entrada do primeiro case real, Double A Challenge).
 */
export default function WorkPage() {
  const cases = projects.filter((p) => p.status !== 'concept');
  const studies = projects.filter((p) => p.status === 'concept');
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <>
      <Section className="lg:py-20" theme="dark" aria-labelledby="work-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="grid grid-cols-3 border-y border-line py-3 font-mono text-label uppercase">
            <span className="text-accent-detail">Selected Work</span>
            <span className="text-center text-muted">Portfólio</span>
            <span className="text-right text-muted">
              {pad(cases.length)} {cases.length === 1 ? 'case' : 'cases'}
              {studies.length ? ` · ${pad(studies.length)} estudos` : null}
            </span>
          </div>
          <div className="grid-editorial items-end gap-y-8">
            <h1
              id="work-title"
              className="col-span-full font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.055em] lg:col-span-9"
            >
              <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
                <span data-reveal-line className="block">
                  Ideias transformadas
                </span>
              </span>{' '}
              <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
                <span data-reveal-line className="block">
                  em soluções<span className="text-accent-detail">.</span>
                </span>
              </span>
            </h1>
            <p className="col-span-full max-w-sm text-body text-muted lg:col-span-3 lg:pb-4">
              Projetos que construímos com nossos clientes e estudos em sites, sistemas, automação e
              inteligência artificial.
            </p>
          </div>
        </Container>
      </Section>

      {/* cases reais — capa larga + texto ao lado */}
      {cases.length ? (
        <Section className="lg:py-20" theme="light" aria-labelledby="cases-title">
          <Container className="flex flex-col gap-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2
                id="cases-title"
                className="font-mono text-label font-normal text-muted uppercase"
              >
                Cases
              </h2>
              <p className="font-mono text-label text-muted uppercase">Projetos de clientes</p>
            </div>
            <ul className="flex flex-col gap-16">
              {cases.map((project) => (
                <li key={project.slug} data-reveal="up">
                  <ProjectLink project={project}>
                    <div className="grid-editorial items-end gap-y-6">
                      <ProjectCover
                        project={project}
                        ratio="16/9"
                        sizes="(min-width: 1024px) 66vw, 100vw"
                        className="col-span-full lg:col-span-8"
                      />
                      <div className="col-span-full flex flex-col gap-4 lg:col-span-4">
                        <ProjectMeta project={project} />
                        <h3 className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em] transition-colors duration-fast group-hover/project:text-accent-detail">
                          {project.title}{' '}
                          <ArrowUpRight
                            aria-hidden="true"
                            className="inline size-[0.8em] align-baseline"
                          />
                        </h3>
                        <p className="max-w-md text-body text-muted">{project.summary}</p>
                        <span className="font-mono text-label text-fg uppercase underline decoration-accent-detail underline-offset-4">
                          Ver case
                        </span>
                      </div>
                    </div>
                  </ProjectLink>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* estudos conceituais (hoje nenhum: só aparece se voltar a haver itens `concept`) */}
      {studies.length ? (
        <Section
          theme="light"
          aria-labelledby="index-title"
          className={cn('lg:pb-20', cases.length && 'pt-0')}
        >
          <Container className="flex flex-col gap-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-3">
                <SectionLabel>Estudos</SectionLabel>
                <h2
                  id="index-title"
                  className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
                >
                  Estudos conceituais
                </h2>
              </div>
              <p className="max-w-sm font-mono text-label text-muted uppercase">
                Explorações da WIDOO — sem clientes ou resultados declarados
              </p>
            </div>
            <ProjectIndex items={studies} />
          </Container>
        </Section>
      ) : null}

      <ContactCta index={null} />
    </>
  );
}
