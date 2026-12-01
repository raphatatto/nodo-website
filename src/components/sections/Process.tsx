import { process } from '@/content/studio';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { cn } from '@/lib/cn';
import { ProcessMotion } from './ProcessMotion';

/*
 * 03 — Como trabalhamos · "Da ideia ao impacto." — substituiu a seção de Projetos na Home em
 * 2026-11-30 (pedido da usuária: a NODO ainda não tem projetos reais, e o site não inventa cases).
 * As quatro etapas do processo (`content/studio.ts` → `process`, DS §11) em grade; o
 * aprofundamento fica em /studio#metodo. Tema claro, mantendo o ritmo da Home
 * (Carbon → preto → Paper → Carbon → Navy). Animação de rolagem própria (2026-12-01, pedido da
 * usuária: não parecer um PDF): `ProcessMotion`, pelos ganchos `data-pm` — entrada de uma vez ao
 * chegar na tela (título, filetes, linha do tempo com nós e etapas) e um pulso que segue na trilha.
 */
export function Process() {
  const end = process.subline.endsWith('.') ? '.' : '';
  const body = end ? process.subline.slice(0, -1) : process.subline;

  return (
    <Section
      id="processo"
      theme="light"
      data-motion-section="process"
      aria-labelledby="process-title"
      className="lg:py-20"
    >
      <Container className="flex flex-col gap-10 lg:gap-12">
        <header className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div data-pm="label">
              <SectionLabel index="03">How we work</SectionLabel>
            </div>
            <p className="font-mono text-label text-muted uppercase">{process.headline}</p>
          </div>
          <h2
            id="process-title"
            className="font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.055em]"
          >
            <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
              <span data-pm="heading" className="block">
                {body}
                <span className="text-navy">{end || '.'}</span>
              </span>
            </span>
          </h2>
        </header>

        {/*
         * Linha do tempo (2026-12-01, pedido da usuária: a tela estava simples demais). Trilha de
         * "Idea" a "Impact" com um nó por etapa — horizontal no desktop, vertical abaixo de lg —,
         * barra Navy que corre a trilha na entrada e um pulso que segue passando depois. Atrás, no
         * desktop, filetes tracejados de "planta técnica" marcam as colunas (o nó fica sobre eles).
         */}
        <ol
          data-pm="steps"
          className="relative isolate grid gap-y-12 pt-10 pb-12 lg:grid-cols-4 lg:gap-x-grid lg:pt-16 lg:pb-0"
        >
          {/* filetes das colunas (desktop): surgem abaixo do título e somem embaixo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-24 -bottom-32 -z-10 hidden grid-cols-4 gap-x-grid [mask-image:linear-gradient(to_bottom,transparent,#000_25%,#000_75%,transparent)] lg:grid"
          >
            {process.steps.map((step, i) => (
              <span
                key={step.index}
                data-pm="guide"
                className={cn(
                  'border-l border-dashed border-line',
                  i === process.steps.length - 1 && 'border-r',
                )}
              />
            ))}
          </div>

          {/* trilha: base, barra Navy (cheia sem JS; corre do zero na entrada) e o pulso de depois */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 bottom-12 left-[5.5px] w-px lg:top-[calc(4rem+5.5px)] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto"
          >
            <span data-pm="track" className="absolute inset-0 bg-line" />
            <span data-pm="progress" className="absolute inset-0 bg-navy" />
            <span data-pm="pulse" className="process-pulse absolute inset-0">
              <span className="absolute top-0 left-0 size-2 -translate-x-[3.5px] -translate-y-1 rounded-full bg-navy shadow-[0_0_0_4px_color-mix(in_oklab,var(--nodo-navy)_18%,transparent)] lg:-translate-y-[3.5px]" />
            </span>
          </div>

          {/* pontas da trilha */}
          <span
            aria-hidden="true"
            data-pm="end"
            className="absolute top-0 left-0 font-mono text-label text-muted uppercase lg:top-6"
          >
            Idea
          </span>
          <span
            aria-hidden="true"
            data-pm="end"
            className="absolute bottom-0 left-0 font-mono text-label text-navy uppercase lg:top-6 lg:right-0 lg:bottom-auto lg:left-auto"
          >
            Impact <span className="lg:hidden">↓</span>
            <span className="hidden lg:inline">→</span>
          </span>

          {process.steps.map((step) => (
            <li key={step.index} data-pm="step" className="relative pl-10 lg:pt-10 lg:pl-0">
              {/* nó da etapa, sobre a trilha */}
              <span
                aria-hidden="true"
                data-pm="node"
                className="absolute top-1 left-0 grid size-3 place-items-center rounded-full border border-navy bg-bg lg:top-0"
              >
                <span data-pm="dot" className="size-1.5 rounded-full bg-navy" />
              </span>
              <div className="flex flex-col gap-4">
                <span
                  aria-hidden="true"
                  data-pm="number"
                  className="block font-display text-[clamp(3rem,5vw,5rem)] leading-[0.8] font-bold tracking-[-0.06em] text-navy"
                >
                  {step.index}
                </span>
                <h3 data-pm="text" className="font-display text-h3 font-bold">
                  {step.name}
                </h3>
                <p data-pm="text" className="text-body">
                  {step.text}
                </p>
                <p data-pm="text" className="text-small text-muted">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div data-pm="cta" className="self-start">
          <Button href="/studio#metodo" variant="outline" arrow>
            Conheça nosso método
          </Button>
        </div>
      </Container>
      <ProcessMotion />
    </Section>
  );
}
