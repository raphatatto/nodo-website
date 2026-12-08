import Image from 'next/image';
import Link from 'next/link';
import { Plus, ArrowUpRight } from 'lucide-react';
import { media } from '@/lib/media';
import { services, type Service } from '@/content/services';
import { KnotFigure } from '@/components/art/KnotFigure';
import { ServiceObject } from '@/components/art/objects/ServiceObject';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { IntelligenceVideo } from './IntelligenceVideo';
import { ServiceVideo } from './ServiceVideo';

/**
 * Vídeo no lugar do objeto: a flor nascendo em Web & Experience (2026-11-30) e o rosto com a mão
 * em Intelligence (2026-12-01), que acompanha o mouse (`scrub`).
 */
const VIDEOS: Partial<Record<Service['id'], { src: string; still: string; scrub?: boolean }>> = {
  web: { src: media('/videos/flor.mp4'), still: media('/videos/flor.png') },
  intelligence: {
    src: media('/videos/intelligence-turn.mp4'),
    still: media('/videos/intelligence.png'),
    scrub: true,
  },
};

/**
 * Imagem no lugar do objeto, com movimento leve só em CSS (`.service-drift` em globals.css):
 * a malha em Automation (2026-12-01, pedido da usuária).
 */
const IMAGES: Partial<Record<Service['id'], string>> = {
  automation: media('/images/services/automation-mesh.png'),
};

function Visual({ s, scope }: { s: Service; scope: string }) {
  const image = IMAGES[s.id];
  if (image) {
    return (
      // fundo preto da imagem some no preto da seção
      <div className="service-drift relative aspect-square w-full mix-blend-lighten">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-contain"
        />
      </div>
    );
  }
  const video = VIDEOS[s.id];
  if (video?.scrub) {
    return <IntelligenceVideo service={s.id} src={video.src} still={video.still} />;
  }
  return video ? (
    <ServiceVideo service={s.id} src={video.src} still={video.still} />
  ) : (
    <ServiceObject id={s.object.id} scope={scope} />
  );
}

/*
 * 02 — Serviços · "O que construímos." — accordion editorial + palco de objeto.
 * Resumo das quatro áreas (reestruturação de 2026-11-30): cada item tem o texto curto
 * (`site.services[].teaser`) e um link discreto para o capítulo em /expertise#<id>; a lista
 * completa de serviços fica só na página de Serviços.
 * Zero JS: <details name="expertise"> é um accordion exclusivo nativo (teclado, busca
 * do navegador abre o item) e o palco mostra o objeto do serviço aberto via CSS :has()
 * (regras `.expertise` em globals.css). O 1º serviço vem aberto.
 * Etapa 6 (M03): o evento `toggle` dos <details> seta `data-active-service` e a cena 3D
 * troca geometria/material/posição do objeto — os SVGs viram fallback (`data-scene-fallback`).
 */

function Caption({ s }: { s: Service }) {
  // a legenda descreve o objeto WIDOO; o vídeo não tem
  if (VIDEOS[s.id] || IMAGES[s.id]) return null;
  return (
    <figcaption className="flex flex-wrap justify-between gap-x-4 gap-y-1 font-mono text-label text-muted uppercase">
      <span>
        Object {s.object.code.slice(1)} — {s.object.name}
      </span>
      <span>{s.object.material}</span>
    </figcaption>
  );
}

export function Expertise() {
  return (
    <Section
      id="expertise"
      theme="dark"
      data-motion-section="expertise"
      aria-labelledby="expertise-title"
      // seção compacta (pedido da usuária, 2026-11-30): título e as quatro áreas cabem numa tela
      // de notebook — sem precisar rolar para ver o que a WIDOO faz.
      // Fundo preto puro (pedido da usuária, 2026-11-30): o mesmo preto do vídeo da flor, para o
      // quadro do vídeo não aparecer como um bloco mais escuro sobre o Carbon. Valor artístico pontual.
      // `overflow-x-clip`: a figura do Intelligence é escalada e sangra além da coluna da direita
      // `flex justify-center`: na pilha (ScrollStack) a seção ocupa a tela toda e o conteúdo centraliza
      className="expertise flex flex-col justify-center overflow-x-clip bg-[#000] lg:py-20"
    >
      <Container className="flex flex-col gap-10 lg:gap-12">
        <header className="grid-editorial items-end gap-y-6">
          <div className="col-span-full flex flex-col gap-5 lg:col-span-8">
            <SectionLabel index="02">Services</SectionLabel>
            <h2
              id="expertise-title"
              className="font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.055em]"
            >
              <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
                <span data-reveal-line className="block">
                  O que construímos<span className="text-accent-detail">.</span>
                </span>
              </span>
            </h2>
          </div>
          <div className="col-span-full flex flex-col gap-4 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:pb-2">
            <p data-reveal="up" className="text-body text-muted">
              Quatro áreas que se combinam em soluções sob medida — do site ao sistema, da automação
              à inteligência artificial.
            </p>
          </div>
        </header>

        <div className="grid-editorial gap-y-10">
          {/* lista de serviços */}
          <div className="col-span-full lg:col-span-7">
            {services.map((s, i) => (
              <details
                key={s.id}
                data-reveal="up"
                name="expertise"
                data-service={s.id}
                open={i === 0}
                className="group/service border-t border-line last:border-b"
              >
                <summary className="grid cursor-pointer list-none grid-cols-[2rem_1fr_auto] items-center gap-x-4 py-4 md:grid-cols-[3rem_1fr_auto] lg:py-3.5 [&::-webkit-details-marker]:hidden">
                  <span className="font-mono text-label text-muted">{s.index}</span>{' '}
                  <span className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-5">
                    <span className="font-display text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1] font-bold tracking-[-0.045em] text-muted transition-colors duration-standard ease-out group-open/service:text-fg group-hover/service:text-fg">
                      {s.name}
                    </span>{' '}
                    <span className="font-mono text-label text-muted uppercase">
                      {s.description}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-control place-items-center rounded-pill border border-line transition-colors duration-fast group-hover/service:border-control"
                  >
                    <Plus
                      strokeWidth={1.5}
                      className="size-4 transition-transform duration-standard ease-out group-open/service:rotate-45"
                    />
                  </span>
                </summary>

                <div className="grid gap-6 pb-6 pl-[calc(2rem+1rem)] md:grid-cols-2 md:pl-[calc(3rem+1rem)]">
                  <div className="flex flex-col items-start gap-1 md:col-span-2">
                    <p className="max-w-xl text-body text-muted">{s.teaser}</p>
                    <Link
                      href={`/expertise#${s.id}`}
                      className="inline-flex min-h-control items-center gap-2 font-mono text-label uppercase underline-offset-[6px] transition-colors duration-fast hover:text-accent-detail hover:underline"
                    >
                      Saiba mais<span className="sr-only"> sobre {s.name}</span>
                      <ArrowUpRight aria-hidden="true" className="size-[1.1em]" />
                    </Link>
                  </div>
                  {/* objeto dentro do painel (mobile/tablet) */}
                  <figure
                    aria-hidden="true"
                    className="flex max-w-sm flex-col gap-3 md:col-span-2 lg:hidden"
                  >
                    <Visual s={s} scope={`panel-${s.id}`} />
                    <Caption s={s} />
                  </figure>
                </div>
              </details>
            ))}
            <Button href="/expertise" variant="secondary" arrow className="mt-8">
              Explorar todos os serviços
            </Button>
          </div>

          {/* palco sticky (desktop) — objeto do serviço aberto */}
          <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div
              aria-hidden="true"
              data-scene-anchor="service-stage"
              className="sticky top-24 grid aspect-square grid-cols-1 grid-rows-1"
            >
              {services.map((s) => (
                <figure
                  key={s.id}
                  data-stage-object={s.object.id}
                  data-scene-fallback
                  className="col-start-1 row-start-1 flex flex-col justify-between gap-6"
                >
                  <div className="flex flex-1 items-center">
                    <Visual s={s} scope="stage" />
                  </div>
                  <Caption s={s} />
                </figure>
              ))}
              {/* nenhum item aberto: o nó, símbolo de conexão */}
              <figure
                data-stage-object="knot"
                className="col-start-1 row-start-1 flex flex-col justify-between gap-6"
              >
                <div className="flex flex-1 items-center">
                  <KnotFigure mode="line" haloClassName="stroke-bg" className="w-full" />
                </div>
                <figcaption className="font-mono text-label text-muted uppercase">
                  Object 01 — The Knot
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
