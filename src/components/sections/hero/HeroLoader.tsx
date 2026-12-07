'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { bufferedFraction, preloadRefused } from './buffered';

/**
 * Loader do Hero (pedido da usuária, 2026-12-01): os vídeos demoravam a baixar e a animação
 * travava. A tela Carbon mostra "widoo." entrando letra a letra (2026-12-02: a marca virou Widoo
 * e a troca de letras "oodiw → widoo" saiu, pedido da usuária) e o loader sai quando o vídeo do Hero está baixado (`data-hero-video-ready`,
 * publicado pelo `LoopVideo` das mãos) e o do Metal Human (`data-metal-human-ready` no <html>,
 * publicado pelo `MetalHumanVideo`, que baixa desde a abertura — 2026-12-01, pedido da usuária). Ao sair, marca `data-hero-loaded` no Hero.
 * Desde 2026-12-06 (pedido da usuária) também espera a flor de "O que construímos" e mostra a
 * porcentagem baixada (média dos vídeos) com uma linha que enche.
 *
 * Nunca prende a página: sai até MAX ms depois da abertura (só com CSS, some sozinho em 12 s —
 * `.widoo-loader`). O vídeo das mãos só começa a tocar quando o loader sai (`LoopVideo`), então a
 * 1ª volta é vista desde o começo.
 * Sem JS ou com movimento reduzido: não aparece (o Hero fica no pôster).
 * Enquanto está na tela, a entrada do Header/Hero espera (`data-active`, ver globals.css).
 * Decorativo (`aria-hidden`): o conteúdo continua acessível por baixo.
 */

const LETTERS = ['w', 'i', 'd', 'o', 'o'];
/** Tempo mínimo na tela (entrada das letras + o ponto, ms). */
const MIN = 1800;
/**
 * Prazo máximo contado da abertura da página (ms) — o mesmo atraso da trava só-CSS
 * (`.widoo-loader` em globals.css). Ao mudar um, mude o outro.
 */
const MAX = 12000;
/** Saída (ms) — igual a `duration-scene`. */
const FADE = 700;

const REDUCED = '(prefers-reduced-motion: reduce)';

// Save-Data não conta (2026-12-02): o vídeo das mãos toca com ele, então o loader também aparece
const motionAllowed = () =>
  !window.matchMedia(REDUCED).matches && document.documentElement.dataset.motion !== 'reduced';

export function HeroLoader() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = ref.current;
    // a seção do topo da Home (desde 2026-12-01, a faixa das mãos)
    const hero = root?.closest<HTMLElement>('section');
    if (!root || !hero) return;

    const timers: number[] = [];
    let finished = false;
    let minDone = false;
    let frame = 0;
    const percent = root.querySelector<HTMLElement>('[data-loader-percent]');
    const bar = root.querySelector<HTMLElement>('[data-loader-bar]');
    const paint = (value: number) => {
      if (percent) percent.textContent = `${Math.round(value * 100)}%`;
      if (bar) bar.style.transform = `scaleX(${value})`;
    };

    const finish = (fade: boolean) => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      // saída no prazo máximo: o número não fica parado no meio enquanto some
      paint(1);
      hero.dataset.heroLoaded = '';
      delete root.dataset.active;
      root.dataset.done = '';
      timers.push(window.setTimeout(() => setGone(true), fade ? FADE : 0));
    };

    /*
     * JS lento (rede ruim, 1º acesso sem cache): a trava só-CSS pode já ter escondido o loader antes
     * de o script chegar. Aí não há o que esperar — libera o vídeo na hora, senão o loader seguiria
     * "ativo" invisível e a faixa ficaria vazia. Se ainda não disparou, o JS assume o controle.
     */
    const failsafe = root
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName === 'widoo-loader-failsafe');
    const elapsed = performance.now();
    if (!motionAllowed() || elapsed >= MAX - FADE) {
      finish(false);
      return;
    }
    failsafe?.cancel();
    root.dataset.active = '';

    /*
     * Os vídeos esperados, procurados a cada quadro (os players montam depois da hidratação):
     * as mãos (aqui), o Metal Human (seção do robô) e, desde 2026-12-06, a flor de "O que
     * construímos" (o palco visível) — ela baixava só ao chegar na seção e a rolagem travava ali.
     * Vídeo que não está na página (outra página, palco escondido) não conta.
     */
    const html = document.documentElement;
    type Tracked = { video: HTMLVideoElement | null; done: (video: HTMLVideoElement) => boolean };
    const tracked = (): Tracked[] => [
      {
        video: hero.querySelector('video'),
        done: () => hero.dataset.heroVideoReady !== undefined,
      },
      {
        video: document.querySelector('[data-metal-human] video'),
        done: () => html.dataset.metalHumanReady !== undefined,
      },
      {
        video:
          [...document.querySelectorAll<HTMLVideoElement>('#expertise .service-idle video')].find(
            (video) => video.getClientRects().length > 0,
          ) ?? null,
        // baixado inteiro, ou o navegador parou de baixar sabendo que toca até o fim
        done: (video) =>
          bufferedFraction(video) > 0.98 ||
          (video.readyState >= 4 && video.networkState === video.NETWORK_IDLE) ||
          // iPhone: não baixa antes de tocar; não há o que esperar
          preloadRefused(video),
      },
    ];

    // porcentagem: média dos vídeos presentes; o número na tela anda suave e nunca volta
    let shown = 0;
    const tick = () => {
      if (finished) return;
      const parts = tracked().flatMap(({ video, done }) =>
        video ? [done(video) ? 1 : bufferedFraction(video)] : [],
      );
      const target = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 1;
      if (target > shown)
        shown = Math.min(target, shown + Math.max((target - shown) * 0.08, 0.004));
      paint(shown);
      if (minDone && target >= 1 && shown >= 0.999) {
        finish(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    timers.push(
      window.setTimeout(() => {
        minDone = true;
      }, MIN),
      window.setTimeout(() => finish(true), Math.max(MIN, MAX - elapsed)),
    );

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
      /*
       * Saiu da Home antes de o loader terminar (2026-12-07): o Next guarda a página anterior
       * escondida em vez de desmontá-la, e o `data-active` que ficava para trás pausava a entrada
       * (`.widoo-enter-*`, ver globals.css) da página nova — o topo do case abria vazio.
       */
      delete root.dataset.active;
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-hero-loader
      // cores fixas da marca: o loader fica dentro da faixa clara, onde `text-fg` seria Carbon (sumia no fundo)
      className="widoo-loader group fixed inset-0 z-50 grid place-items-center bg-carbon text-paper transition-opacity duration-scene ease-out data-done:opacity-0"
    >
      {/* sem JS o loader nem aparece */}
      <noscript>
        <style>{'[data-hero-loader]{display:none}'}</style>
      </noscript>
      <div className="flex flex-col gap-6">
        <p className="flex items-baseline font-display text-hero leading-none font-bold tracking-(--tracking-display)">
          {/* letras sobem uma a uma; o ponto azul entra por último */}
          {[...LETTERS, '.'].map((letter, i) => (
            <span
              key={i}
              style={{ '--letter-delay': `${i * 80}ms` } as CSSProperties}
              className={cn(
                'widoo-loader-letter inline-block',
                i === LETTERS.length && 'text-blue-light',
              )}
            >
              {letter}
            </span>
          ))}
        </p>
        {/* progresso do download dos vídeos (2026-12-06, pedido da usuária); o JS atualiza */}
        <div className="flex items-center gap-4 font-mono text-label text-silver uppercase">
          <span className="relative h-px flex-1 overflow-hidden bg-white/15">
            <span
              data-loader-bar
              className="absolute inset-0 origin-left scale-x-0 bg-blue-light"
            />
          </span>
          <span data-loader-percent className="w-[4ch] text-right tabular-nums">
            0%
          </span>
        </div>
      </div>
    </div>
  );
}
