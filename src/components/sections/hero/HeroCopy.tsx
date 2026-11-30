import { site } from '@/config/site';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Text } from '@/components/ui/Text';

/**
 * Conteúdo do Hero. `hero-stage` + `data-stage`: cada bloco aparece num estágio da rolagem
 * (`data-hero-stage` no Hero, definido pelo `HeroScrub`; CSS em globals.css).
 * - 0: etiqueta, proposta de valor (h1), descrição e CTAs — o único estágio sem JS / com movimento
 *   reduzido. Precisa passar no teste de cinco segundos (reestruturação de 2026-11-30).
 * - 1: "Everything is connected." enquanto a esfera começa a explodir. Decorativa (`aria-hidden`);
 *   o leitor de tela fica com o h1.
 * - 2 a 4: sem texto aqui (projetos em `HeroChapters`; explosão, clarão e túnel de metal).
 *   O manifesto e o processo saíram do Hero em 2026-11-30: vivem em /studio.
 */
export function HeroCopy() {
  const { primary, secondary } = site.cta;

  return (
    <div data-hero-content className="relative flex h-full flex-col">
      {/* linha do Header overlay */}
      <div className="min-h-20 shrink-0" />
      <div className="min-h-8 flex-[5]" />

      <Container className="relative">
        <div data-stage="0" className="hero-stage">
          <div className="flex flex-col gap-5 md:gap-6">
            <SectionLabel className="nodo-enter-up text-fg">{site.category}</SectionLabel>
            {/*
             * Escala própria (valor artístico pontual): a frase em português é mais longa que a
             * antiga headline; no `text-hero` (até 9,2vw) "Tecnologia sob medida" passaria da tela.
             * Reduzida em 2026-11-30 (pedido da usuária: tudo grande demais).
             */}
            <h1
              id="hero-title"
              className="max-w-[16ch] font-display text-[clamp(2.25rem,5vw,5.5rem)] leading-[0.95] font-bold tracking-[-0.045em] text-fg"
            >
              <span data-hero-line className="block">
                Tecnologia sob medida
              </span>{' '}
              <span data-hero-line className="block">
                para o seu negócio<span className="text-blue-light">.</span>
              </span>
            </h1>
          </div>
        </div>

        {/* estágios seguintes, no mesmo lugar da headline (ancorados na base dela) */}
        <p
          aria-hidden="true"
          data-stage="1"
          className="hero-stage absolute inset-x-gutter bottom-0 font-display text-[clamp(2.25rem,5vw,5.5rem)] leading-[0.95] font-bold tracking-[-0.045em] text-fg"
        >
          {site.concept.replace(/\.$/, '')}
          <span className="text-blue-light">.</span>
        </p>
      </Container>

      <div className="min-h-10 flex-[2]" />

      <Container className="pb-10 lg:pb-12">
        <div data-stage="0" className="hero-stage grid-editorial">
          {/* coluna larga o bastante para os dois CTAs numa linha (1024 → 6 col., 1280 → 5) */}
          <div className="nodo-enter-up col-span-4 flex flex-col gap-6 [--enter-delay:300ms] md:col-span-5 lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8">
            <Text className="text-fg">{site.description}</Text>
            <div className="flex flex-wrap gap-3">
              {primary.available ? (
                <Button href={primary.href} arrow>
                  {primary.label}
                </Button>
              ) : (
                <Button arrow>{primary.label}</Button>
              )}
              <Button
                href={secondary.available ? secondary.href : '#expertise'}
                variant="secondary"
              >
                {secondary.label}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
