import type { CSSProperties } from 'react';
import Image from 'next/image';
import { process } from '@/content/studio';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ProcessCarousel } from './ProcessCarousel';

/*
 * 03 — Como trabalhamos · "Da ideia ao impacto." — substituiu a seção de Projetos na Home em
 * 2026-11-30 (a WIDOO ainda não tem projetos reais). As quatro etapas de `content/studio.ts` →
 * `process`; o aprofundamento fica em /studio#metodo. Fundo preto puro (continua o Metal Human).
 *
 * Rolagem lateral (2026-12-01, pedido da usuária — no lugar da linha do tempo em 4 colunas): a
 * seção fica parada na tela enquanto a rolagem desliza as etapas para o lado. O número da etapa
 * atual fica gigante; o próximo aparece pequeno ao lado, em segundo plano, e cresce quando chega a
 * vez dele (o anterior sai pela esquerda). Cada etapa "segura" um pouco no lugar antes da próxima.
 * Só CSS de rolagem (regras `.process-rail` em globals.css): `view-timeline` da seção anima
 * `--p` (0 → 3, a etapa atual) e cada etapa calcula tamanho/opacidade pela distância até `--p`.
 * Sem suporte (Firefox hoje), sem `animation-timeline` ou com movimento reduzido: as quatro etapas
 * em grade, completas, sem rolagem presa. Rolagem nativa, sem JS.
 *
 * Imagens das etapas (2026-12-05, pedido da usuária): Unsplash, em `public/images/process/`
 * (registro em docs/ASSETS.md). No trilho do desktop ficam à direita do número e do texto; no do
 * celular, numa faixa acima do número; na grade, em cima de cada etapa.
 */
export function Process() {
  const end = process.subline.endsWith('.') ? '.' : '';
  const body = end ? process.subline.slice(0, -1) : process.subline;
  const total = String(process.steps.length).padStart(2, '0');

  return (
    <Section
      id="processo"
      theme="dark"
      spacing="none"
      data-motion-section="process"
      aria-labelledby="process-title"
      // preto puro, o mesmo do Metal Human logo acima (valor artístico pontual)
      style={{ '--steps': process.steps.length } as CSSProperties}
      className="process-rail bg-[#000]"
    >
      <div className="process-rail-stage flex flex-col py-section lg:py-20">
        <Container className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionLabel index="03">How we work</SectionLabel>
            <p className="font-mono text-label text-muted uppercase">{process.headline}</p>
          </div>
          <h2
            id="process-title"
            className="font-display text-[clamp(2.25rem,4vw,4rem)] leading-[0.9] font-bold tracking-[-0.055em]"
          >
            {body}
            <span className="text-accent-detail">{end || '.'}</span>
          </h2>
        </Container>

        {/*
         * etapas: no desktop, em grade (padrão) ou num trilho que desliza com a rolagem
         * (`.process-rail`); abaixo de lg (2026-12-06), carrossel lateral com scroll-snap que
         * sangra até a borda da tela e avança sozinho (`ProcessCarousel`) — rolar para baixo
         * passa direto, sem prender a página
         */}
        <Container className="process-rail-viewport mt-10 flex-1 lg:mt-16">
          <ol
            data-process-track
            className="process-rail-track grid [scrollbar-width:none] gap-x-grid gap-y-14 max-lg:-mx-gutter max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-gutter max-lg:gap-4 max-lg:overflow-x-auto max-lg:overscroll-x-contain max-lg:px-gutter max-lg:pb-2 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden"
          >
            {process.steps.map((step, i) => (
              <li
                key={step.index}
                style={{ '--i': i } as CSSProperties}
                className="process-rail-step flex flex-col gap-6 max-lg:w-[82%] max-lg:shrink-0 max-lg:snap-start max-lg:gap-5 md:max-lg:w-[44%]"
              >
                {/* imagem da etapa (decorativa, Unsplash — ver docs/ASSETS.md): em cima no carrossel
                    e na grade; à direita do número e do texto no trilho do desktop */}
                <div className="process-rail-media relative aspect-[4/5] w-full max-w-xs overflow-hidden rounded-sm border border-line bg-graphite max-lg:aspect-[4/3] max-lg:max-w-none">
                  <Image
                    src={step.image}
                    alt=""
                    fill
                    sizes="(width >= 64rem) 22rem, (width >= 48rem) 40vw, 80vw"
                    className="object-cover"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="process-rail-number block font-display text-[clamp(5rem,9vw,8rem)] leading-[0.78] font-bold tracking-[-0.07em] text-accent-detail"
                >
                  {step.index}
                </span>
                <div className="process-rail-text flex max-w-md flex-col gap-3">
                  <h3 className="font-display text-h3 font-bold">{step.name}</h3>
                  <p className="text-body-lg">{step.text}</p>
                  <p className="text-small text-muted">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>

        <Container className="process-rail-actions mt-8 flex flex-wrap items-center justify-between gap-6 lg:mt-12">
          <Button href="/studio#metodo" variant="outline" arrow>
            Conheça nosso método
          </Button>
          {/* andamento: no carrossel do celular (o `ProcessCarousel` enche a barra) e no trilho do
              desktop (CSS); na grade sem trilho, escondido */}
          <div
            aria-hidden="true"
            className="process-rail-progress flex items-center gap-4 max-lg:order-first max-lg:w-full lg:hidden"
          >
            <span className="font-mono text-label text-muted">01</span>
            <span className="relative h-px w-32 bg-line max-lg:flex-1 md:w-48">
              <span className="process-rail-bar absolute inset-0 origin-left bg-accent-detail max-lg:scale-x-0" />
            </span>
            <span className="font-mono text-label text-muted">{total}</span>
          </div>
        </Container>
      </div>
      <ProcessCarousel />
    </Section>
  );
}
