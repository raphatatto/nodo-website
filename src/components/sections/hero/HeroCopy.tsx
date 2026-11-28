import { site } from '@/config/site';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Text } from '@/components/ui/Text';

const line = 'block w-fit transition-transform duration-scene ease-out';

/** Conteúdo do Hero: etiqueta, headline sobre o rosto, descrição e CTAs. */
export function HeroCopy() {
  const { primary, secondary } = site.cta;

  return (
    <div data-hero-content className="flex min-h-svh flex-col">
      {/* linha do Header overlay */}
      <div className="min-h-20 shrink-0" />
      <div className="min-h-8 flex-[5]" />

      <Container className="flex flex-col gap-5 md:gap-6">
        {/* Paper (não muted): o cinza não atinge 4,5:1 sobre a foto */}
        <SectionLabel index="00" className="nodo-enter-up text-fg">
          {site.category}
        </SectionLabel>
        <h1 id="hero-title" className="font-display text-hero font-bold text-fg">
          {/* `data-hero-line`: gancho por linha para motion futuro */}
          <span data-hero-line className={line}>
            Creativity meets
          </span>{' '}
          <span data-hero-line className={line}>
            engineering<span className="text-blue-light">.</span>
          </span>
        </h1>
      </Container>

      <div className="min-h-10 flex-[2]" />

      <Container className="pb-10 lg:pb-12">
        <div className="grid-editorial">
          {/* coluna larga o bastante para os dois CTAs numa linha (1024 → 6 col., 1280 → 5) */}
          <div className="nodo-enter-up col-span-4 flex flex-col gap-6 [--enter-delay:300ms] md:col-span-5 lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8">
            <Text className="text-fg">{site.description}</Text>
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
  );
}
