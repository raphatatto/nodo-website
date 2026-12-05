import { site } from '@/config/site';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Text } from '@/components/ui/Text';

/**
 * Conteúdo do Hero: etiqueta, proposta de valor (h1), descrição e CTAs — sempre visíveis (o vídeo
 * toca sozinho por baixo; não há mais estágios de texto pela rolagem desde 2026-11-30). Precisa
 * passar no teste de cinco segundos.
 * Desktop (lg+, 2026-12-01, pedido da usuária: "nada por cima do busto"): tudo empilhado numa
 * coluna estreita à esquerda — etiqueta, headline, descrição e CTAs —, no vão ao lado do busto.
 * Abaixo de lg o texto segue em duas partes (headline no meio, descrição e CTAs embaixo).
 */
export function HeroCopy() {
  const { primary, secondary } = site.cta;

  return (
    <div data-hero-content className="relative flex h-full flex-col">
      {/* linha do Header overlay */}
      <div className="min-h-20 shrink-0" />
      <div className="min-h-8 flex-[5] lg:flex-[4]" />

      <Container className="relative">
        <div>
          <div className="flex flex-col gap-5 md:gap-6">
            <SectionLabel className="widoo-enter-up text-fg">{site.category}</SectionLabel>
            {/*
             * Escala própria (valor artístico pontual): a frase em português é mais longa que a
             * antiga headline; no `text-hero` (até 9,2vw) "Tecnologia sob medida" passaria da tela.
             * Reduzida em 2026-11-30 (pedido da usuária: tudo grande demais).
             * Desktop (lg+): 3vw (32 → 52px) para a frase terminar antes do busto do Metal Human,
             * que fica no centro (pedido da usuária, 2026-11-30: o texto estava em cima do boneco).
             */}
            <h1
              id="hero-title"
              className="max-w-[16ch] font-display text-[clamp(2.25rem,5vw,5.5rem)] leading-[0.95] font-bold tracking-[-0.045em] text-fg lg:text-[clamp(2rem,3vw,3.25rem)]"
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
      </Container>

      <div className="min-h-10 flex-[2] lg:min-h-8 lg:flex-none" />

      <Container className="pb-10 lg:pb-0">
        <div className="grid-editorial">
          {/* mobile/tablet: coluna larga o bastante para os dois CTAs numa linha; desktop: 3 colunas, à esquerda, os CTAs quebram em linhas */}
          <div className="widoo-enter-up col-span-4 flex flex-col gap-6 [--enter-delay:300ms] md:col-span-5 lg:col-span-3 lg:col-start-1">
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

      {/* desktop: sobra de baixo, para o bloco de texto ficar ao lado do busto */}
      <div className="hidden lg:block lg:min-h-8 lg:flex-[3]" />
    </div>
  );
}
