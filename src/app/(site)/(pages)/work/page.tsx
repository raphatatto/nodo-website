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

export const metadata: Metadata = {
  title: 'Projetos',
  description:
    'Portfólio da NODO: estudos em sites, sistemas, automação e inteligência artificial, com o contexto, o desafio e a solução de cada projeto.',
};

/*
 * /work (Projetos) — portfólio completo (reestruturação de 2026-11-30). Página mais visual:
 * masthead Carbon → dois projetos em destaque com capas grandes → índice tipográfico com todos os
 * projetos (Creative Index) → CTA. Sem filtros: quatro projetos não justificam a funcionalidade.
 * Todos os projetos atuais são estudos conceituais — sinalizado no índice e em cada projeto
 * (`statusLabel`). Quando houver projetos de cliente, `status: 'client'` os diferencia.
 */
export default function WorkPage() {
  const count = String(projects.length).padStart(2, '0');
  const highlights = projects.slice(0, 2);
  const allConcepts = projects.every((p) => p.status === 'concept');

  return (
    <>
      <Section className="lg:py-20" theme="dark" aria-labelledby="work-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="grid grid-cols-3 border-y border-line py-3 font-mono text-label uppercase">
            <span className="text-accent-detail">Selected Work</span>
            <span className="text-center text-muted">Portfólio</span>
            <span className="text-right text-muted">{count} projetos · 2026</span>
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
              Projetos e estudos em sites, sistemas, automação e inteligência artificial — cada um
              com o contexto, o desafio e a solução proposta.
            </p>
          </div>
        </Container>
      </Section>

      {/* destaques — capas grandes, lado a lado no desktop */}
      <Section className="lg:py-20" theme="light" aria-labelledby="highlights-title">
        <Container className="flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="highlights-title"
              className="font-mono text-label font-normal text-muted uppercase"
            >
              Em destaque
            </h2>
            {allConcepts ? (
              <p className="font-mono text-label text-muted uppercase">Estudos conceituais</p>
            ) : null}
          </div>
          <ul className="grid-editorial gap-y-14">
            {highlights.map((project, i) => (
              <li
                key={project.slug}
                data-reveal="up"
                className={cn('col-span-full md:col-span-4 lg:col-span-6', i === 1 && 'lg:mt-20')}
              >
                <ProjectLink project={project} className="flex flex-col gap-5">
                  <ProjectCover
                    project={project}
                    ratio="4/3"
                    sizes="(min-width: 1024px) 50vw, (min-width: 768px) 50vw, 100vw"
                  />
                  <div className="flex flex-col gap-3">
                    <ProjectMeta project={project} />
                    <h3 className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em] transition-colors duration-fast group-hover/project:text-accent-detail">
                      {project.title} <span aria-hidden="true">↗</span>
                    </h3>
                    <p className="max-w-md text-body text-muted">{project.summary}</p>
                  </div>
                </ProjectLink>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* portfólio completo */}
      <Section theme="light" aria-labelledby="index-title" className="pt-0 lg:pb-20">
        <Container className="flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-3">
              <SectionLabel>Portfólio completo</SectionLabel>
              <h2
                id="index-title"
                className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
              >
                Todos os projetos
              </h2>
            </div>
            {allConcepts ? (
              <p className="max-w-sm font-mono text-label text-muted uppercase">
                Todos os projetos atuais são estudos conceituais da NODO — sem clientes ou
                resultados declarados
              </p>
            ) : null}
          </div>
          <ProjectIndex />
        </Container>
      </Section>

      <ContactCta index={null} />
    </>
  );
}
