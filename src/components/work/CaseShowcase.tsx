import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { statusLabel, type Project, type ProjectCoverImage } from '@/content/projects';
import { Container } from '@/components/layout/Container';
import { Section, type Theme } from '@/components/layout/Section';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { cn } from '@/lib/cn';

/*
 * Apresentação de case real (2026-12-02, pedido da usuária: o case "padrão" ficou simples demais
 * perto do resto da WIDOO). Usada por /work/[slug] quando o case tem `caseStudy.showcase`.
 *
 * Hero de tela cheia (título em escala de hero + plataforma em perspectiva) → manifesto com as
 * palavras acendendo na rolagem + fatos em números → contexto/desafio/solução → a plataforma em
 * telas que se empilham (sticky, só CSS, a partir de lg) → "no bolso" com os celulares em leque.
 * Motion só pelos ganchos do ScrollMotion (`data-reveal`, `data-parallax`, `data-media`) e pelas
 * entradas CSS `widoo-enter-up`/`widoo-float`: sem JS ou com movimento reduzido, tudo visível e parado.
 */

/** Ciclo de atmosferas das telas da plataforma (DS §05: Dark → Light → Signal, como revista). */
const PANEL_THEMES: Theme[] = ['dark', 'light', 'signal', 'light', 'dark'];

/** Número vazado gigante ao fundo de cada tela — contorno pela cor da marca (valor artístico). */
function outline(theme: Theme): CSSProperties {
  return {
    WebkitTextStroke: `2px var(${theme === 'light' ? '--widoo-navy' : '--widoo-blue-light'})`,
  };
}

function BrowserFrame({
  image,
  sizes,
  priority,
  className,
}: {
  image: ProjectCoverImage;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-md border border-white/10 bg-graphite shadow-2xl',
        className,
      )}
    >
      <div aria-hidden="true" className="flex h-6 items-center gap-1.5 px-3 md:h-8">
        <span className="size-2 rounded-pill bg-steel md:size-2.5" />
        <span className="size-2 rounded-pill bg-steel md:size-2.5" />
        <span className="size-2 rounded-pill bg-steel md:size-2.5" />
      </div>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        priority={priority}
        className="block h-auto w-full"
      />
    </div>
  );
}

function PhoneFrame({
  image,
  sizes,
  className,
}: {
  image: ProjectCoverImage;
  sizes: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        // cantos e moldura de aparelho (valores artísticos)
        'overflow-hidden rounded-[14%/6.5%] border-[5px] border-graphite bg-carbon shadow-2xl md:border-8',
        className,
      )}
    >
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        className="block h-auto w-full"
      />
    </div>
  );
}

export function CaseShowcase({ project }: { project: Project }) {
  const cs = project.caseStudy;
  const showcase = cs.showcase ?? [];
  const mobile = cs.mobile ?? [];
  const heroPhone = mobile[1] ?? mobile[0];
  const total = String(showcase.length).padStart(2, '0');
  // "Double A Challenge" → última palavra na 2ª linha, com o ponto azul da WIDOO
  const words = project.title.split(' ');
  const titleLines = [words.slice(0, -1).join(' '), words.at(-1)];

  const story = [
    { label: 'Contexto', text: cs.context },
    { label: 'Desafio', text: cs.challenge },
    { label: 'Solução', text: cs.solution },
  ];

  return (
    <>
      {/* ── hero ─────────────────────────────────────────────── */}
      <Section
        theme="dark"
        spacing="none"
        aria-labelledby="case-title"
        // sobe por baixo do Header sticky (pt-3/4 + cápsula ≈ 78px): sem faixa clara acima do hero
        className="relative isolate -mt-20 overflow-hidden"
      >
        {/* brilho Navy por trás da plataforma (atmosfera do próprio Double A) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(55%_50%_at_68%_72%,var(--widoo-navy)_0%,transparent_70%),radial-gradient(40%_40%_at_15%_10%,var(--widoo-blue-deep)_0%,transparent_70%)]"
        />
        <Container className="flex flex-col gap-10 pt-28 pb-16 lg:gap-12 lg:pt-32 lg:pb-24">
          <div className="grid grid-cols-2 border-y border-line py-3 font-mono text-label uppercase md:grid-cols-3">
            <nav aria-label="Trilha" className="flex items-center gap-2">
              <Link href="/work" className="text-accent-detail hover:text-fg">
                Projetos
              </Link>
              <span aria-hidden="true" className="text-muted">
                /
              </span>
              <span aria-current="page">Case {project.index}</span>
            </nav>
            <span className="hidden text-center text-muted md:block">
              {project.service} · {project.year}
            </span>
            <span className="text-right text-accent-detail">{statusLabel[project.status]}</span>
          </div>

          <h1
            id="case-title"
            className="font-display text-[clamp(3.25rem,12.4vw,13.5rem)] leading-[0.84] font-bold tracking-[-0.065em]"
          >
            {titleLines.map((line, i) => (
              <span
                key={line}
                className="widoo-enter-up block"
                style={{ '--enter-delay': `${i * 120}ms` } as CSSProperties}
              >
                {line}
                {i === titleLines.length - 1 ? <span className="text-accent-detail">.</span> : null}
              </span>
            ))}
          </h1>

          <div className="grid-editorial items-end gap-y-14">
            <div
              className="widoo-enter-up col-span-full flex flex-col gap-6 lg:col-span-4 lg:pb-10"
              style={{ '--enter-delay': '360ms' } as CSSProperties}
            >
              <p className="max-w-md text-body-lg text-muted">{project.summary}</p>
              <ul className="flex flex-wrap gap-2 font-mono text-label uppercase">
                {project.disciplines.map((d) => (
                  <li key={d} className="rounded-pill border border-line px-3 py-1">
                    {d}
                  </li>
                ))}
              </ul>
            </div>

            {/* a plataforma em perspectiva: notebook flutuando + celular à frente */}
            <div
              className="widoo-enter-up relative col-span-full lg:col-span-8 lg:mt-4"
              style={{ '--enter-delay': '480ms' } as CSSProperties}
            >
              <div data-parallax="-5" className="[perspective:2400px]">
                <div className="widoo-float">
                  {/* rotação 3D: valor artístico */}
                  <div className="[transform:rotateX(8deg)_rotateY(-14deg)_rotateZ(1.5deg)]">
                    <BrowserFrame
                      image={project.cover}
                      priority
                      sizes="(min-width: 1024px) 64vw, 100vw"
                    />
                  </div>
                </div>
              </div>
              {heroPhone ? (
                <div
                  data-parallax="-14"
                  // abaixo de lg, dentro do conteúdo: girado, o celular saía pela borda da tela
                  className="absolute right-[2%] -bottom-[14%] w-[26%] md:w-[20%] lg:-right-[2%]"
                >
                  <PhoneFrame image={heroPhone} sizes="22vw" className="rotate-6" />
                </div>
              ) : null}
            </div>
          </div>
        </Container>
      </Section>

      {/* ── manifesto + fatos ───────────────────────────────── */}
      {cs.statement ? (
        <Section theme="dark" aria-labelledby="case-statement" className="lg:pt-40">
          <Container className="flex flex-col gap-20 lg:gap-28">
            <div className="flex flex-col gap-8">
              <SectionLabel>The brief</SectionLabel>
              <h2 id="case-statement" className="sr-only">
                Sobre o projeto
              </h2>
              <p
                data-reveal="words"
                className="max-w-6xl font-display text-[clamp(2rem,4.6vw,4.75rem)] leading-[1.02] font-bold tracking-[-0.045em]"
              >
                {cs.statement}
              </p>
            </div>
            {cs.facts?.length ? (
              <dl className="grid grid-cols-2 border-t border-line md:grid-cols-4">
                {cs.facts.map((f, i) => (
                  <div
                    key={f.label}
                    data-reveal="up"
                    className={cn(
                      'flex flex-col gap-3 border-line py-8 pr-4',
                      i > 0 && 'md:border-l md:pl-6',
                      i % 2 === 1 && 'max-md:border-l max-md:pl-4',
                      i > 1 && 'max-md:border-t',
                    )}
                  >
                    <dt className="order-2 font-mono text-label text-muted uppercase">{f.label}</dt>
                    <dd className="font-display text-[clamp(3.5rem,8vw,8.5rem)] leading-[0.85] font-bold tracking-[-0.06em] text-accent-detail">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </Container>
        </Section>
      ) : null}

      {/* ── contexto · desafio · solução ─────────────────────── */}
      <Section theme="light" aria-labelledby="case-story">
        <Container className="flex flex-col gap-14">
          <div className="grid-editorial items-end gap-y-6">
            <h2
              id="case-story"
              className="col-span-full font-display text-[clamp(2.5rem,6vw,6.5rem)] leading-[0.9] font-bold tracking-[-0.055em] lg:col-span-8"
            >
              <span className="-my-[0.14em] block overflow-y-clip py-[0.14em]">
                <span data-reveal-line className="block">
                  Do desafio
                </span>
              </span>
              <span className="-my-[0.14em] block overflow-y-clip py-[0.14em]">
                <span data-reveal-line className="block">
                  à plataforma<span className="text-accent-detail">.</span>
                </span>
              </span>
            </h2>
          </div>
          <ol className="grid-editorial gap-y-10">
            {story.map((c, i) => (
              <li
                key={c.label}
                data-reveal="up"
                className="col-span-full flex flex-col gap-4 border-t-2 border-fg pt-5 md:col-span-4 lg:col-span-4"
              >
                <span className="flex items-baseline justify-between font-mono text-label uppercase">
                  <span>{c.label}</span>
                  <span className="text-muted">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <p className="text-body-lg">{c.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* ── a plataforma: telas que se empilham ─────────────── */}
      {showcase.length ? (
        <div aria-labelledby="case-showcase" role="region">
          <h2 id="case-showcase" className="sr-only">
            A plataforma
          </h2>
          {showcase.map((block, i) => {
            const theme = PANEL_THEMES[i % PANEL_THEMES.length]!;
            const n = String(i + 1).padStart(2, '0');
            const [first, second] = block.images;
            return (
              <Section
                key={block.title}
                theme={theme}
                spacing="none"
                aria-labelledby={`panel-${i}`}
                className="relative isolate overflow-hidden lg:sticky lg:top-0 lg:h-svh"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[0.3em] -left-[0.06em] -z-10 font-display text-[clamp(11rem,34vw,36rem)] leading-none font-bold tracking-[-0.08em] text-transparent opacity-20 select-none"
                  style={outline(theme)}
                >
                  {n}
                </span>
                <Container className="grid-editorial h-full items-center gap-y-10 py-20 lg:pt-24 lg:pb-12">
                  <div className="col-span-full flex flex-col gap-5 lg:col-span-4 lg:gap-[clamp(0.75rem,2.5svh,1.25rem)]">
                    <span className="flex items-center gap-3 font-mono text-label uppercase">
                      <span aria-hidden="true" className="h-px w-10 bg-current" />
                      The platform · {n} / {total}
                    </span>
                    {/* tamanho limitado também pela altura (9svh): no desktop o painel tem a
                        altura da tela, e em notebooks baixos o texto passava do fim dele */}
                    <h3
                      id={`panel-${i}`}
                      className="font-display text-[clamp(2.5rem,min(5vw,9svh),5.25rem)] leading-[0.88] font-bold tracking-[-0.055em]"
                    >
                      {block.title}
                      <span className="text-accent-detail">.</span>
                    </h3>
                    <p className="max-w-sm text-body-lg text-muted">{block.text}</p>
                    {block.quote ? (
                      <figure className="mt-2 flex flex-col gap-2 border-l-2 border-accent-detail pl-4">
                        <blockquote className="font-display text-h3 leading-tight font-bold lg:text-[length:min(var(--type-h3),5svh)]">
                          “{block.quote}”
                        </blockquote>
                        <figcaption className="font-mono text-label text-muted uppercase">
                          Resposta real da assistente
                        </figcaption>
                      </figure>
                    ) : null}
                  </div>

                  {/* largura máxima pela altura da tela (lg+): as janelas cabem no painel preso
                      (100svh) mesmo em notebooks baixos, como 1366×657 */}
                  <div className="relative col-span-full lg:col-span-8 lg:col-start-5 lg:max-w-[calc((100svh-11rem)*1.5)] lg:justify-self-end">
                    {first ? (
                      <div data-reveal="up" className={cn(second && 'lg:w-[86%]')}>
                        <BrowserFrame image={first} sizes="(min-width: 1024px) 58vw, 100vw" />
                      </div>
                    ) : null}
                    {second ? (
                      <div
                        data-parallax="-10"
                        className="mt-6 lg:absolute lg:top-[42%] lg:right-0 lg:mt-0 lg:w-[60%]"
                      >
                        <BrowserFrame image={second} sizes="(min-width: 1024px) 40vw, 100vw" />
                      </div>
                    ) : null}
                  </div>
                </Container>
              </Section>
            );
          })}
        </div>
      ) : null}

      {/* ── no bolso: celulares em leque ─────────────────────── */}
      {mobile.length ? (
        <Section
          theme="signal"
          aria-labelledby="case-mobile"
          className="relative isolate overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-navy to-blue-deep"
          />
          <Container className="flex flex-col gap-16 lg:gap-24">
            <div className="grid-editorial items-end gap-y-6">
              <div className="col-span-full flex flex-col gap-6 lg:col-span-8">
                <SectionLabel>Mobile first</SectionLabel>
                <h2
                  id="case-mobile"
                  className="font-display text-[clamp(2.75rem,7vw,7.5rem)] leading-[0.86] font-bold tracking-[-0.06em]"
                >
                  <span className="-my-[0.14em] block overflow-y-clip py-[0.14em]">
                    <span data-reveal-line className="block">
                      No bolso de cada
                    </span>
                  </span>
                  <span className="-my-[0.14em] block overflow-y-clip py-[0.14em]">
                    <span data-reveal-line className="block">
                      participante.
                    </span>
                  </span>
                </h2>
              </div>
              <p className="col-span-full max-w-sm text-body-lg lg:col-span-4 lg:pb-3">
                É no celular que o desafio acontece: navegação inferior, telas leves e a assistente
                sempre a um toque.
              </p>
            </div>
            {/* larguras e espaços em %: os três celulares (girados) sempre cabem na largura —
                com 31% + 40px fixos, o da direita saía da tela no tablet */}
            <ul className="flex items-start justify-center gap-[4%]">
              {mobile.map((img, i) => (
                <li
                  key={img.src}
                  data-parallax={['6', '-8', '12'][i % 3]}
                  className={cn('w-[29%] max-w-80', i === 1 && 'z-10 -mt-2 md:-mt-10')}
                >
                  <PhoneFrame
                    image={img}
                    sizes="(min-width: 768px) 26vw, 31vw"
                    className={cn(i === 0 && 'rotate-[-7deg]', i === 2 && 'rotate-[7deg]')}
                  />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}
    </>
  );
}
