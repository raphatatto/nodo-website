import { site } from '@/config/site';
import { manifesto } from '@/content/studio';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Text } from '@/components/ui/Text';

const line = 'block w-fit';

/**
 * Conteúdo do Hero. `hero-stage` + `data-stage`: cada bloco aparece num estágio da rolagem
 * (`data-hero-stage` no Hero, definido pelo `HeroScrub`; CSS em globals.css).
 * - 0: etiqueta, headline, descrição e CTAs — o único estágio sem JS / com movimento reduzido.
 * - 1 e 2: frases do DS (§02) que trocam enquanto a esfera explode. Decorativas (`aria-hidden`):
 *   repetem copy que já existe no site; o leitor de tela fica com o h1.
 * - 3: sem texto (explosão, clarão e escurecimento até o preto).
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
            <SectionLabel index="00" className="nodo-enter-up text-fg">
              {site.category}
            </SectionLabel>
            <h1 id="hero-title" className="font-display text-hero font-bold text-fg">
              <span data-hero-line className={line}>
                Creativity meets
              </span>{' '}
              <span data-hero-line className={line}>
                engineering<span className="text-blue-light">.</span>
              </span>
            </h1>
          </div>
        </div>

        {/* estágios seguintes, no mesmo lugar da headline (ancorados na base dela) */}
        <p
          aria-hidden="true"
          data-stage="1"
          className="hero-stage absolute inset-x-gutter bottom-0 font-display text-hero font-bold text-fg"
        >
          {site.concept.replace(/\.$/, '')}
          <span className="text-blue-light">.</span>
        </p>
        <p
          aria-hidden="true"
          data-stage="3"
          className="hero-stage absolute inset-x-gutter bottom-0 font-display text-h1 font-bold text-fg"
        >
          {manifesto.headline.map((text) => (
            <span key={text} className="block">
              {text}
            </span>
          ))}
        </p>
      </Container>

      <div className="min-h-10 flex-[2]" />

      <Container className="pb-10 lg:pb-12">
        <div data-stage="0" className="hero-stage grid-editorial">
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
