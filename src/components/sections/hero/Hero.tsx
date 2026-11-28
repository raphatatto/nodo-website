import { site } from '@/config/site';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Text } from '@/components/ui/Text';
import { HeroMedia } from './HeroMedia';

/*
 * 00 — Hero · composição fotográfica (substitui o Hero B "The Knot" a pedido, 2026-11-28).
 * Fotografia em tela cheia e tipografia formam uma peça só: a headline em Display atravessa o
 * rosto (não há divisão texto | imagem). Sem legendas técnicas nem elementos decorativos.
 * - Posição vertical da headline: espaçadores flexíveis 5:2 a mantêm no terço central
 *   (boca/queixo) em qualquer altura de tela; em telas baixas eles encolhem até o mínimo.
 * - Camadas: mídia + gradientes (`HeroMedia`) → conteúdo (`data-hero-content`).
 * - Preparado para vídeo e transições de scroll: ver `HeroMedia` e `media.ts`.
 * - O Header global (variante `overlay`) ocupa a primeira linha (reservada abaixo).
 */
export function Hero() {
  const { primary, secondary } = site.cta;

  return (
    <Section
      theme="dark"
      spacing="none"
      data-motion-section="hero"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-bg"
    >
      <HeroMedia />

      <div data-hero-content className="flex min-h-svh flex-col">
        {/* linha do Header overlay */}
        <div className="min-h-20 shrink-0" />
        <div className="min-h-8 flex-[5]" />

        <Container className="flex flex-col gap-5 md:gap-6">
          {/* Paper (não muted): o cinza não atinge 4,5:1 sobre a foto */}
          <SectionLabel index="00" className="text-fg">
            {site.category}
          </SectionLabel>
          <h1 id="hero-title" className="font-display text-hero font-bold">
            Creativity meets
            <br />
            engineering<span className="text-blue-light">.</span>
          </h1>
        </Container>

        <div className="min-h-10 flex-[2]" />

        <Container className="pb-10 lg:pb-12">
          <div className="grid-editorial">
            {/* coluna larga o bastante para os dois CTAs numa linha (1024 → 6 col., 1280 → 5) */}
            <div className="col-span-4 flex flex-col gap-6 md:col-span-5 lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8">
              <Text>{site.description}</Text>
              <div className="flex flex-wrap gap-3">
                {/* Sem /contact publicado, o CTA primário não aponta para rota inexistente. */}
                {primary.available ? (
                  <Button href={primary.href} arrow>
                    {primary.label}
                  </Button>
                ) : (
                  <Button arrow>{primary.label}</Button>
                )}
                <Button href={secondary.available ? secondary.href : '#work'} variant="secondary">
                  {secondary.label}
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </Section>
  );
}
