import { process } from '@/content/studio';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';

/*
 * 03 — Como trabalhamos · "Da ideia ao impacto." — substituiu a seção de Projetos na Home em
 * 2026-11-30 (pedido da usuária: a NODO ainda não tem projetos reais, e o site não inventa cases).
 * As quatro etapas do processo (`content/studio.ts` → `process`, DS §11) em grade; o
 * aprofundamento fica em /studio#metodo. Tema claro, mantendo o ritmo da Home
 * (Carbon → preto → Paper → Carbon → Navy). Animações de rolagem via ganchos (`ScrollMotion`).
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
            <SectionLabel index="03">How we work</SectionLabel>
            <p className="font-mono text-label text-muted uppercase">{process.headline}</p>
          </div>
          <h2
            id="process-title"
            className="font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.055em]"
          >
            <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
              <span data-reveal-line className="block">
                {body}
                <span className="text-navy">{end || '.'}</span>
              </span>
            </span>
          </h2>
        </header>

        <ol className="grid gap-x-grid gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {process.steps.map((step) => (
            <li
              key={step.index}
              data-reveal="up"
              className="flex flex-col gap-4 border-t border-line pt-6"
            >
              <span
                aria-hidden="true"
                className="font-display text-[clamp(3rem,5vw,5rem)] leading-[0.8] font-bold tracking-[-0.06em] text-navy"
              >
                {step.index}
              </span>
              <h3 className="font-display text-h3 font-bold">{step.name}</h3>
              <p className="text-body">{step.text}</p>
              <p className="text-small text-muted">{step.detail}</p>
            </li>
          ))}
        </ol>

        <Button href="/studio#metodo" variant="outline" arrow className="self-start">
          Conheça nosso método
        </Button>
      </Container>
    </Section>
  );
}
