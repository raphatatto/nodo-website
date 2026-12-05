import type { Metadata } from 'next';
import Image from 'next/image';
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
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ContactCta } from '@/components/sections/ContactCta';
import { StatueFigure } from '@/components/sections/StatueFigure';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { cn } from '@/lib/cn';

export const metadata: Metadata = {
  title: 'Why WIDOO',
  description:
    'Conheça a WIDOO: estúdio independente de tecnologia que conecta design, engenharia e inteligência artificial — fundadores, diferenciais e como trabalhamos.',
};

/*
 * /studio (Why WIDOO, antes "Sobre") — toda a comunicação institucional (reestruturação de 2026-11-30), em tom mais
 * humano: Quem somos → Nossa visão → Fundadores → Diferenciais → Como trabalhamos →
 * Relacionamento → CTA. Textos do DS (§01, §02, §11) e da reestruturação.
 * Fundadores: só nomes e fotos reais (2026-12-01).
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
            </div>
          </div>
        </Container>
      </Section>

      {/* Nossa visão */}
      <Section className="lg:py-20" theme="dark" aria-labelledby="vision-title">
        <Container className="flex flex-col gap-12 lg:gap-16">
          <div className="flex flex-col gap-6">
            <SectionLabel>Nossa visão</SectionLabel>
            <h2
              id="vision-title"
              className="max-w-5xl font-display text-[clamp(2rem,4.4vw,4.25rem)] leading-[0.95] font-bold tracking-[-0.045em]"
            >
              Criatividade, engenharia e inteligência no mesmo projeto
              <span className="text-accent-detail">.</span>
            </h2>
          </div>
          {/* estátua de dados à esquerda (olha para o cursor), manifesto à direita */}
          <div className="grid-editorial items-center gap-y-10">
            <StatueFigure className="col-span-full mx-auto max-w-sm md:col-span-4 md:max-w-none lg:col-span-5" />
            <div className="col-span-full flex flex-col gap-6 md:col-span-5 md:col-start-5 lg:col-span-5 lg:col-start-8">
              {shortManifesto.map((line) => (
                <p key={line} data-reveal="up" className="text-body-lg text-muted">
                  {line}
                </p>
              ))}
            </div>
          </div>
          <ol className="grid gap-px border-t border-line md:grid-cols-3">
            {pillars.map((p) => (
              <li key={p.index} data-reveal="up" className="flex flex-col gap-4 pt-8 md:pr-8">
                <span className="font-mono text-label text-muted">{p.index}</span>
                <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.5rem)] leading-none font-bold tracking-[-0.045em]">
                  {p.name}
                </h3>
                <p className="max-w-xs text-body text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Valores — um por linha, em tipo de cartaz (2026-12-01, pedido do usuário) */}
      <Section className="lg:py-20" theme="dark" aria-labelledby="values-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <SectionLabel>
            <span id="values-title">Valores</span>
          </SectionLabel>
          <ol className="border-t border-line">
            {values.map((v, i) => (
              /*
               * O parágrafo abre no hover e no foco do teclado (tabIndex). Em telas de toque (sem
               * hover) fica sempre aberto. Fica no DOM o tempo todo: leitores de tela leem tudo.
               */
              <li
                key={v.name}
                tabIndex={0}
                className="group flex items-baseline gap-4 border-b border-line py-4 outline-none focus-visible:ring-2 focus-visible:ring-focus md:gap-8 lg:py-6"
              >
                <span className="w-8 shrink-0 font-mono text-label text-muted transition-colors duration-fast group-hover:text-accent-detail group-focus-visible:text-accent-detail">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex min-w-0 flex-col">
                  {/* tamanho de cartaz: valor artístico pontual, cabe "Responsabilidade" numa linha */}
                  <span className="-my-[0.14em] block min-w-0 overflow-x-visible overflow-y-clip py-[0.14em] font-display text-[clamp(1.75rem,8.5vw,9.5rem)] leading-[0.9] font-bold tracking-[-0.055em] break-words">
                    <span data-reveal-line className="block">
                      {v.name}
                      <span className="text-accent-detail">.</span>
                    </span>
                  </span>
                  <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-standard ease-out group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] motion-reduce:transition-none [@media(hover:none)]:grid-rows-[1fr]">
                    <p className="max-w-xl overflow-hidden text-body-lg text-muted">
                      <span className="block pt-4 lg:pt-6">{v.text}</span>
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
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
              A WIDOO é conduzida por dois fundadores que acompanham cada projeto do primeiro
              contato à entrega.
            </p>
          </div>
          {/*
           * Fundadores em "página de revista" (2026-12-01): uma faixa por pessoa, foto 4:5 e o nome
           * em tipo de cartaz, espelhadas (01 foto à esquerda, 02 foto à direita). Só nome e foto.
           * Hover: a foto ganha cor e cresce de leve, o sobrenome desliza e acende em Navy. Em toque,
           * foto já colorida. A foto fica pequena (≤ ~380px) para não ampliar além do original.
           */}
          <ul className="border-t border-line">
            {founders.map((f, i) => {
              const index = String(i + 1).padStart(2, '0');
              const [firstName, ...rest] = f.name.split(' ');
              const mirrored = i % 2 === 1;
              return (
                <li
                  key={f.name}
                  data-reveal="up"
                  className="group grid-editorial items-end gap-y-6 border-b border-line py-10 lg:py-14"
                >
                  <figure
                    className={cn(
                      'relative col-span-3 aspect-[4/5] w-full overflow-hidden bg-surface md:col-span-3 lg:col-span-3',
                      mirrored && 'md:order-last md:col-start-6 lg:col-start-10',
                    )}
                  >
                    <Image
                      src={f.photo.src}
                      alt={f.photo.alt}
                      fill
                      sizes="(min-width: 64rem) 25vw, (min-width: 48rem) 37vw, 75vw"
                      style={{ objectPosition: f.photo.position }}
                      className="object-cover grayscale transition-[filter,scale] duration-scene ease-out group-hover:scale-[1.04] group-hover:grayscale-0 motion-reduce:transition-none [@media(hover:none)]:grayscale-0"
                    />
                  </figure>
                  <div
                    className={cn(
                      'col-span-full flex flex-col gap-4 md:col-span-5 lg:col-span-8',
                      mirrored
                        ? 'md:col-start-1 md:row-start-1 lg:col-start-1'
                        : 'md:col-start-4 md:items-end md:text-right lg:col-start-5',
                    )}
                  >
                    <span className="font-mono text-label text-muted">
                      {index} / {String(founders.length).padStart(2, '0')}
                    </span>
                    {/* nome de cartaz: valor artístico pontual */}
                    <h3 className="font-display text-[clamp(3rem,9vw,9.5rem)] leading-[0.85] font-bold tracking-[-0.06em]">
                      <span className="block">{firstName}</span>
                      <span
                        className={cn(
                          'block transition-[translate,color] duration-standard ease-out group-hover:text-navy motion-reduce:transition-none',
                          mirrored ? 'group-hover:translate-x-4' : 'group-hover:-translate-x-4',
                        )}
                      >
                        {rest.join(' ')}
                        <span className="text-navy">.</span>
                      </span>
                    </h3>
                  </div>
                </li>
              );
            })}
          </ul>
        </Container>
      </Section>

      {/* Diferenciais */}
      <Section className="lg:py-20" theme="dark" aria-labelledby="diff-title">
        <Container className="flex flex-col gap-10 lg:gap-12">
          <div className="flex flex-col gap-6">
            <SectionLabel>Why WIDOO</SectionLabel>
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
