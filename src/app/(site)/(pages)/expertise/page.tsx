import type { Metadata } from 'next';
import Link from 'next/link';
import { projects, statusLabel } from '@/content/projects';
import { expertiseIntro, services } from '@/content/services';
import { ServiceObject } from '@/components/art/objects/ServiceObject';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ProjectVisual } from '@/components/work/ProjectVisual';
import { ContactCta } from '@/components/sections/ContactCta';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Tag } from '@/components/ui/Tag';
import { cn } from '@/lib/cn';
import { ArrowUpRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Serviços',
  description:
    'Sites, sistemas, automações e inteligência artificial sob medida: conheça as soluções da WIDOO, os problemas que resolvem e onde se aplicam.',
};

/*
 * /expertise (Serviços) — aprofunda a seção Serviços da Home (reestruturação de 2026-11-30).
 * Página explicativa: um capítulo por área, alternando Paper e Carbon, sempre na mesma ordem
 * para facilitar a comparação — identificação editorial, título, explicação, problemas,
 * serviços, aplicações, objeto WIDOO (sticky) e CTA. As âncoras (`#web`, `#digital-products`,
 * `#automation`, `#intelligence`) recebem os links da Home.
 */
export default function ExpertisePage() {
  return (
    <>
      <Section className="lg:py-20" theme="dark" aria-labelledby="expertise-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="grid-editorial items-end gap-y-8">
            <div className="col-span-full flex flex-col gap-8 lg:col-span-8">
              <SectionLabel>Services</SectionLabel>
              <h1
                id="expertise-title"
                className="font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.05em]"
              >
                Soluções digitais construídas para o seu negócio
                <span className="text-accent-detail">.</span>
              </h1>
            </div>
            <p className="col-span-full text-body text-muted md:col-span-6 lg:col-span-4 lg:col-start-9 lg:pb-4">
              {expertiseIntro}
            </p>
          </div>
          {/* sumário dos capítulos */}
          <nav aria-label="Áreas nesta página">
            <ol className="grid border-t border-line md:grid-cols-4">
              {services.map((s) => (
                <li
                  key={s.id}
                  data-reveal="up"
                  className="border-b border-line md:border-r md:last:border-r-0"
                >
                  <a
                    href={`#${s.id}`}
                    className="flex min-h-control flex-col gap-1 py-4 transition-colors duration-fast hover:text-accent-detail md:px-4 md:first:pl-0"
                  >
                    <span className="font-mono text-label text-muted">{s.index}</span>
                    <span className="font-display text-body-lg font-bold">{s.name}</span>
                    <span className="text-small text-muted">{s.description}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </Container>
      </Section>

      {services.map((s, i) => {
        const related = projects.find((p) => p.service === s.name);
        const flip = i % 2 === 1;
        return (
          <Section
            key={s.id}
            id={s.id}
            theme={flip ? 'dark' : 'light'}
            aria-labelledby={`${s.id}-title`}
            className="scroll-mt-20 lg:py-20"
          >
            <Container className="grid-editorial items-start gap-y-12">
              <div
                className={cn(
                  'col-span-full flex flex-col gap-8 lg:col-span-6',
                  flip && 'lg:col-start-7 lg:row-start-1',
                )}
              >
                {/* 1–2. identificação editorial e título */}
                <div className="flex flex-col gap-4">
                  <span className="font-mono text-label text-muted uppercase">
                    {s.index} / {String(services.length).padStart(2, '0')} — {s.name}
                  </span>
                  <h2
                    id={`${s.id}-title`}
                    className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
                  >
                    {s.title.replace(/\.$/, '')}
                    <span className="text-accent-detail">.</span>
                  </h2>
                </div>

                {/* 3. explicação */}
                <p className="max-w-xl text-body">{s.explanation}</p>

                {/* 4. problemas */}
                <div className="flex max-w-xl flex-col gap-4">
                  <h3 className="font-mono text-label font-normal text-muted uppercase">
                    Problemas que resolvemos
                  </h3>
                  <ul className="flex flex-col divide-y divide-line border-y border-line">
                    {s.problems.map((p) => (
                      <li key={p} className="flex items-baseline gap-3 py-3 text-body">
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-pill bg-accent-detail"
                        />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 5. serviços */}
                <div className="flex flex-col gap-4">
                  <h3 className="font-mono text-label font-normal text-muted uppercase">
                    Serviços
                  </h3>
                  <ul className="flex max-w-xl flex-wrap gap-2">
                    {s.offerings.map((o) => (
                      <li key={o}>
                        <Tag>{o}</Tag>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 6. aplicações */}
                <div className="flex max-w-xl flex-col gap-3">
                  <h3 className="font-mono text-label font-normal text-muted uppercase">
                    Onde se aplica
                  </h3>
                  <ul className="flex flex-col gap-2 text-body text-muted">
                    {s.applications.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>

                {/* 8. CTA */}
                <div className="flex flex-wrap items-center gap-6">
                  <Button href="/contact" arrow>
                    Iniciar um projeto
                  </Button>
                  {related ? (
                    <Link
                      href={`/work/${related.slug}`}
                      prefetch
                      className="group/rel flex items-center gap-4"
                    >
                      <span className="relative block aspect-[4/3] w-20 shrink-0 overflow-hidden bg-carbon">
                        <ProjectVisual
                          project={related}
                          alt=""
                          sizes="80px"
                          className="object-cover"
                        />
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <span className="font-mono text-label text-muted uppercase">
                          Projeto relacionado · {statusLabel[related.status]}
                        </span>
                        <span className="font-display text-body font-bold transition-colors duration-fast group-hover/rel:text-accent-detail">
                          {related.title}{' '}
                          <ArrowUpRight
                            aria-hidden="true"
                            className="inline size-[0.8em] align-baseline"
                          />
                        </span>
                      </span>
                    </Link>
                  ) : null}
                </div>
              </div>

              {/* 7. elemento visual — objeto WIDOO da área */}
              <figure
                aria-hidden="true"
                className={cn(
                  'col-span-full flex flex-col gap-4 md:col-span-6 lg:sticky lg:top-24 lg:col-span-5',
                  flip ? 'lg:col-start-1 lg:row-start-1' : 'lg:col-start-8',
                )}
              >
                <ServiceObject id={s.object.id} scope={`page-${s.id}`} />
                <figcaption className="flex flex-wrap justify-between gap-x-4 gap-y-1 font-mono text-label text-muted uppercase">
                  <span>
                    Object {s.object.code.slice(1)} — {s.object.name}
                  </span>
                  <span>{s.object.material}</span>
                </figcaption>
              </figure>
            </Container>
          </Section>
        );
      })}

      <ContactCta
        index={null}
        heading={['Não sabe qual', 'solução escolher?']}
        text="Conte qual é o desafio do seu negócio. Na primeira conversa, ajudamos a identificar a combinação certa de soluções."
      />
    </>
  );
}
