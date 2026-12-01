import type { Metadata } from 'next';
import { site } from '@/config/site';
import {
  differentiators,
  founders,
  manifesto,
  manifestoFull,
  pillars,
  process,
  relationship,
  studioPositioning,
  values,
} from '@/content/studio';
import { ConnectionFigure } from '@/components/art/ConnectionFigure';
import { KnotFigure } from '@/components/art/KnotFigure';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ContactCta } from '@/components/sections/ContactCta';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Tag } from '@/components/ui/Tag';
import { cn } from '@/lib/cn';

export const metadata: Metadata = {
  title: 'Sobre',
  description:
    'Conheça a NODO: estúdio independente de tecnologia que conecta design, engenharia e inteligência artificial — fundadores, diferenciais e como trabalhamos.',
};

/*
 * /studio (Sobre) — toda a comunicação institucional (reestruturação de 2026-11-30), em tom mais
 * humano: Quem somos → Nossa visão → Fundadores → Diferenciais → Como trabalhamos →
 * Relacionamento → CTA. Textos do DS (§01, §02, §11) e da reestruturação.
 * Fundadores: placeholder marcado "a confirmar" até a NODO validar os dados (DS §16).
 */
export default function StudioPage() {
  const [first, second] = manifesto.headline;
  // manifesto em versão curta: abertura, a frase de quem somos e o fechamento
  const shortManifesto = [manifestoFull[0], manifestoFull[3], manifestoFull[4]];

  return (
    <>
      {/* Quem somos */}
      <Section className="lg:py-20" theme="light" aria-labelledby="studio-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionLabel>The Studio</SectionLabel>
            <p className="font-mono text-label text-muted uppercase">{site.category}</p>
          </div>
          <h1
            id="studio-title"
            className="flex flex-col font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.05em]"
          >
            <span>{first}</span>{' '}
            <span className="lg:text-right">
              {second.slice(0, -1)}
              <span className="text-navy">.</span>
            </span>
          </h1>
          <div className="grid-editorial gap-y-12">
            <div className="col-span-full flex flex-col gap-6 md:col-span-5 lg:col-span-6">
              <h2 className="font-mono text-label font-normal text-muted uppercase">Quem somos</h2>
              <p className="font-display text-h3 font-bold">{studioPositioning.is}</p>
              <p className="max-w-xl text-body text-muted">{studioPositioning.blend}</p>
            </div>
            <div className="col-span-3 md:col-span-3 md:col-start-6 lg:col-span-4 lg:col-start-9 lg:self-end">
              <ConnectionFigure
                labels={['Criatividade', 'Engenharia']}
                caption="FIG. 009 — Estúdio independente"
              />
            </div>
          </div>
        </Container>
      </Section>

      {/* Nossa visão */}
      <Section className="lg:py-20" theme="dark" aria-labelledby="vision-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="grid-editorial items-end gap-y-8">
            <div className="col-span-full flex flex-col gap-6 lg:col-span-7">
              <SectionLabel>Nossa visão</SectionLabel>
              <h2
                id="vision-title"
                className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
              >
                Criatividade, engenharia e inteligência no mesmo projeto
                <span className="text-accent-detail">.</span>
              </h2>
            </div>
            <div className="col-span-full flex flex-col gap-6 md:col-span-6 lg:col-span-4 lg:col-start-9">
              {shortManifesto.map((line) => (
                <p key={line} data-reveal="up" className="text-body text-muted">
                  {line}
                </p>
              ))}
            </div>
          </div>
          <ol className="grid gap-px border-y border-line md:grid-cols-3">
            {pillars.map((p) => (
              <li key={p.index} data-reveal="up" className="flex flex-col gap-4 py-8 md:pr-8">
                <span className="font-mono text-label text-muted">{p.index}</span>
                <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.5rem)] leading-none font-bold tracking-[-0.045em]">
                  {p.name}
                </h3>
                <p className="max-w-xs text-body text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
          <div className="grid-editorial items-center gap-y-8">
            <div className="col-span-full flex flex-col gap-4 lg:col-span-8">
              <h3 className="font-mono text-label font-normal text-muted uppercase">Valores</h3>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 font-display text-[clamp(1.25rem,2vw,1.75rem)] font-bold tracking-[-0.03em]">
                {values.map((v, i) => (
                  <li key={v} className="flex items-center gap-6">
                    {v}
                    {i < values.length - 1 ? (
                      <span aria-hidden="true" className="size-2 rounded-pill bg-accent-detail" />
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
            <div
              aria-hidden="true"
              className="col-span-2 md:col-span-3 lg:col-span-3 lg:col-start-10"
            >
              <KnotFigure mode="line" rotation={[0.5, 0.3, 2.2]} haloClassName="stroke-bg" />
            </div>
          </div>
        </Container>
      </Section>

      {/* Fundadores */}
      <Section className="lg:py-20" theme="light" aria-labelledby="founders-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="grid-editorial items-end gap-y-6">
            <div className="col-span-full flex flex-col gap-6 lg:col-span-7">
              <SectionLabel>Founders</SectionLabel>
              <h2
                id="founders-title"
                className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
              >
                Quem constrói com você.
              </h2>
            </div>
            <p className="col-span-full text-body text-muted md:col-span-6 lg:col-span-4 lg:col-start-9">
              A NODO é conduzida por dois fundadores que acompanham cada projeto do primeiro contato
              à entrega — sem intermediários.
            </p>
          </div>
          <ul className="grid-editorial gap-y-10">
            {founders.map((f, i) => (
              <li
                key={f.role}
                data-reveal="up"
                className={cn(
                  'col-span-full flex flex-col gap-5 border-t border-line pt-6 md:col-span-4 lg:col-span-5',
                  i === 1 && 'lg:col-start-8',
                )}
              >
                {/* foto real dos fundadores (DS §12); enquanto não há, um quadro neutro */}
                <div
                  aria-hidden="true"
                  className="grid aspect-[4/5] w-full max-w-xs place-items-center border border-line bg-surface"
                >
                  <span className="font-mono text-label text-muted uppercase">
                    Foto a confirmar
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-h3 font-bold">
                    {f.name ?? `Fundador(a) ${String(i + 1).padStart(2, '0')}`}
                  </h3>
                  <p className="font-mono text-label text-muted uppercase">{f.role}</p>
                  <p className="max-w-sm text-body">{f.focus}</p>
                  {f.skills.length > 0 ? (
                    <ul className="flex flex-wrap gap-2 pt-2">
                      {f.skills.map((s) => (
                        <li key={s}>
                          <Tag>{s}</Tag>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                {!f.confirmed ? (
                  <p className="self-start rounded-pill border border-accent-detail px-3 py-1 font-mono text-label text-accent-detail uppercase">
                    Dados a confirmar
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Diferenciais */}
      <Section className="lg:py-20" theme="dark" aria-labelledby="diff-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="flex flex-col gap-6">
            <SectionLabel>Why NODO</SectionLabel>
            <h2
              id="diff-title"
              className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
            >
              Nossos diferenciais<span className="text-accent-detail">.</span>
            </h2>
          </div>
          <ol className="grid border-t border-line md:grid-cols-2 lg:grid-cols-3">
            {differentiators.map((d, i) => (
              <li
                key={d.name}
                data-reveal="up"
                className="flex flex-col gap-3 border-b border-line py-6 md:pr-8"
              >
                <span className="font-mono text-label text-muted">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-body-lg font-bold">{d.name}</h3>
                <p className="max-w-sm text-small text-muted">{d.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Como trabalhamos */}
      <Section id="metodo" className="lg:py-20" theme="light" aria-labelledby="method-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-6">
              <SectionLabel>Process</SectionLabel>
              <h2
                id="method-title"
                className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
              >
                Como trabalhamos
              </h2>
            </div>
            <p className="font-mono text-label text-muted uppercase">
              {process.headline} {process.subline}
            </p>
          </div>
          <ol className="flex flex-col divide-y divide-line border-y border-line">
            {process.steps.map((s) => (
              <li
                key={s.index}
                data-reveal="up"
                className="grid-editorial items-baseline gap-y-2 py-6"
              >
                <span className="col-span-1 font-mono text-label text-muted">{s.index}</span>
                <h3 className="col-span-3 font-display text-h3 font-bold md:col-span-2 lg:col-span-3">
                  {s.name}
                </h3>
                <p className="col-span-full text-body md:col-span-3 lg:col-span-4">{s.text}</p>
                <p className="col-span-full text-small text-muted md:col-span-2 lg:col-span-4">
                  {s.detail}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Relacionamento */}
      <Section className="lg:py-20" theme="dark" aria-labelledby="relationship-title">
        <Container className="grid-editorial gap-y-12">
          <div className="col-span-full flex flex-col gap-6 lg:col-span-6">
            <SectionLabel>Relationship</SectionLabel>
            <h2
              id="relationship-title"
              className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
            >
              {relationship.headline.replace(/\.$/, '')}
              <span className="text-accent-detail">.</span>
            </h2>
            <p className="max-w-xl text-body text-muted">{relationship.text}</p>
          </div>
          <dl className="col-span-full flex flex-col divide-y divide-line border-y border-line lg:col-span-5 lg:col-start-8 lg:self-end">
            {relationship.points.map((p) => (
              <div
                key={p.name}
                data-reveal="up"
                className="flex flex-col gap-1 py-5 md:grid md:grid-cols-[10rem_1fr] md:gap-4"
              >
                <dt className="font-display text-body-lg font-bold">{p.name}</dt>
                <dd className="text-body text-muted">{p.text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      <ContactCta index={null} />
    </>
  );
}
