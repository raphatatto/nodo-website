import { ArrowDown } from 'lucide-react';
import { site } from '@/config/site';
import { media } from '@/lib/media';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { HeroLoader } from './hero/HeroLoader';
import { LoopVideo } from './LoopVideo';
import { TaglineMotion } from './TaglineMotion';

/*
 * Faixa da frase da WIDOO (pedido da usuária, 2026-12-01): "Creativity meets engineering." sobre o
 * vídeo em loop das mãos (`hero-loop.mp4`, antes o fundo do Hero), logo abaixo dos serviços. Tema
 * Light: o vídeo é cinza-claro, então o texto usa o Carbon do tema. A frase vem de `site.tagline`
 * e o rótulo de `site.concept`.
 * No desktop o texto fica na coluna da esquerda, onde não há mãos; abaixo de lg ele vai para o
 * topo, sobre um véu claro que mantém a leitura.
 * Animação de entrada e parallax: `TaglineMotion`, pelos ganchos `data-tl` (nada some sem JS).
 * Topo da Home desde 2026-12-01 (pedido da usuária: a faixa inteira das mãos trocou de lugar com o
 * Hero do robô): carrega o loader "oodiw → widoo." (espera o vídeo baixar, `LoopVideo announce`), o
 * pôster é o LCP (`priority`). O Header overlay fica por cima (o texto já desce no celular,
 * `pt-28`). Também em 2026-12-01: pé claro (a usuária não quis a faixa preta embaixo), o aviso de
 * rolagem embaixo (os CTAs saíram em 2026-12-01) e a entrada tocando sozinha ao abrir a página, logo depois do loader
 * (`TaglineMotion`), sem depender da rolagem. A frase é o h1 da página desde que o texto do Hero
 * do robô saiu (2026-12-01).
 */

// vídeo original das mãos (no Blob). O dedo com dedo dourado acontece de ~2,5 a ~7,5 s: a 1ª volta
// começa em TOUCH, já no encontro dos dedos, e o pôster é esse mesmo quadro (sem salto).
const VIDEO = media('/images/hero/hero-loop.mp4');
const POSTER = media('/images/hero/hero-loop-poster-touch.jpg');
const TOUCH = 2.5;

export function Tagline() {
  // "Creativity meets engineering." → uma palavra por linha; o ponto final vai em azul
  const words = site.tagline.replace(/[.?!]$/, '').split(' ');
  const end = /[.?!]$/.exec(site.tagline)?.[0] ?? '.';

  return (
    <Section
      theme="light"
      spacing="none"
      data-motion-section="tagline"
      aria-labelledby="tagline-title"
      // tela cheia no topo da Home (pedido da usuária, 2026-12-01: igual ao print enviado)
      className="relative isolate h-svh min-h-[30rem] overflow-hidden"
    >
      <HeroLoader />
      {/* o zoom da entrada fica no wrapper; o parallax, no filho mais alto que a faixa */}
      <div data-tl="media" aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div data-tl="drift" className="absolute inset-x-0 -inset-y-[7%]">
          <LoopVideo src={VIDEO} poster={POSTER} priority announce start={TOUCH} />
        </div>
      </div>
      {/* pé da faixa: claro — o cinza do vídeo se dissolve no Paper do tema (pedido da usuária) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-linear-to-t from-bg via-bg/70 to-transparent"
      />
      {/* véu de leitura: só abaixo de lg, onde o texto fica sobre as mãos */}
      <div
        data-tl="veil"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-bg/75 via-bg/25 to-transparent lg:hidden"
      />

      <Container className="relative flex h-full items-start pt-28 lg:items-center lg:pt-0">
        <div data-tl="heading" className="flex flex-col gap-6 lg:gap-8">
          <p className="flex items-center gap-4 font-mono text-label uppercase">
            <span data-tl="rule" aria-hidden="true" className="h-px w-12 origin-left bg-current" />
            <span data-tl="label">{site.concept}</span>
          </p>
          <h1
            id="tagline-title"
            className="font-display text-[clamp(2.75rem,5.2vw,5.25rem)] leading-[0.9] font-bold tracking-[-0.055em]"
          >
            {words.map((word, i) => (
              <span
                key={word}
                className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]"
              >
                <span data-tl="word" className="block">
                  {word}
                  {i < words.length - 1 ? ' ' : null}
                  {i === words.length - 1 ? (
                    <span data-tl="dot" className="inline-block text-accent-detail">
                      {end}
                    </span>
                  ) : null}
                </span>
              </span>
            ))}
          </h1>
        </div>
      </Container>
      {/*
       * aviso de rolagem (2026-12-01, pedido da usuária, no lugar dos botões): bem discreto, com a
       * seta descendo em loop (`.scroll-hint` em globals.css; parada com movimento reduzido)
       */}
      <a
        href="#expertise"
        data-tl="hint"
        className="absolute bottom-6 left-1/2 flex min-h-control -translate-x-1/2 flex-col items-center justify-center gap-2 px-4 font-mono text-label text-muted uppercase transition-colors duration-fast hover:text-fg"
      >
        <span>Role para explorar</span>
        <ArrowDown aria-hidden="true" strokeWidth={1.5} className="scroll-hint size-4" />
      </a>
      <TaglineMotion />
    </Section>
  );
}
