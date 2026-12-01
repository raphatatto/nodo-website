'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

/**
 * Loader do Hero (pedido da usuária, 2026-12-01): os vídeos demoravam a baixar e a animação
 * travava. A tela Carbon mostra "odon" (nodo de trás para frente); as letras trocam de lugar
 * até formar "nodo." e o loader sai quando os dois vídeos (Hero e Metal Human) estão baixados
 * (`data-hero-video-ready` / `data-hero-figure-ready`, publicados por `HeroPlayer` e
 * `MetalHumanVideo`). Ao sair, marca `data-hero-loaded` no Hero: o vídeo do Hero começa aí.
 *
 * Nunca prende a página: no máximo MAX ms (e, só com CSS, some sozinho em 12 s — `.nodo-loader`).
 * Sem JS, com movimento reduzido ou Save-Data: não aparece (o Hero fica no pôster).
 * Enquanto está na tela, a entrada do Header/Hero espera (`data-active`, ver globals.css).
 * Decorativo (`aria-hidden`): o conteúdo continua acessível por baixo.
 */

const LETTERS = ['n', 'o', 'd', 'o'];
/** Quando as letras trocam de lugar (ms) e quanto dura a troca. */
const SWAP_AT = 1000;
const SWAP = 950;
/** Tempo mínimo na tela (a sequência inteira) e máximo esperando os vídeos (ms). */
const MIN = SWAP_AT + SWAP + 500;
const MAX = 10000;
/** Saída (ms) — igual a `duration-scene`. */
const FADE = 700;

const REDUCED = '(prefers-reduced-motion: reduce)';

const motionAllowed = () => {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return (
    !window.matchMedia(REDUCED).matches &&
    document.documentElement.dataset.motion !== 'reduced' &&
    !connection?.saveData
  );
};

export function HeroLoader() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = ref.current;
    const hero = root?.closest<HTMLElement>('[data-motion-section="hero"]');
    const word = root?.querySelector<HTMLElement>('[data-loader-word]');
    if (!root || !hero || !word) return;

    const timers: number[] = [];
    let finished = false;
    let minDone = false;

    const finish = (fade: boolean) => {
      if (finished) return;
      finished = true;
      hero.dataset.heroLoaded = '';
      delete root.dataset.active;
      root.dataset.done = '';
      timers.push(window.setTimeout(() => setGone(true), fade ? FADE : 0));
    };

    if (!motionAllowed()) {
      finish(false);
      return;
    }
    root.dataset.active = '';

    const ready = () =>
      hero.dataset.heroVideoReady !== undefined && hero.dataset.heroFigureReady !== undefined;
    const check = () => {
      if (minDone && ready()) finish(true);
    };
    const observer = new MutationObserver(check);
    observer.observe(hero, {
      attributes: true,
      attributeFilter: ['data-hero-video-ready', 'data-hero-figure-ready'],
    });

    // "odon" → "nodo": FLIP — mede, inverte a ordem, anima cada letra da posição antiga à nova
    timers.push(
      window.setTimeout(() => {
        const letters = [...word.querySelectorAll<HTMLElement>('[data-letter]')];
        const before = letters.map((letter) => letter.getBoundingClientRect().left);
        word.style.flexDirection = 'row';
        letters.forEach((letter, i) => {
          const dx = (before[i] ?? 0) - letter.getBoundingClientRect().left;
          const arc = (i % 2 ? 1 : -1) * 0.4; // metade passa por cima, metade por baixo
          letter.animate(
            [
              { transform: `translate(${dx}px, 0)` },
              { transform: `translate(${dx / 2}px, ${arc}em)` },
              { transform: 'none' },
            ],
            { duration: SWAP, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
          );
        });
        root.dataset.swapped = '';
      }, SWAP_AT),
      window.setTimeout(() => {
        minDone = true;
        check();
      }, MIN),
      window.setTimeout(() => finish(true), MAX),
    );

    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-hero-loader
      className="nodo-loader group fixed inset-0 z-50 grid place-items-center bg-carbon text-fg transition-opacity duration-scene ease-out data-done:opacity-0"
    >
      {/* sem JS o loader nem aparece */}
      <noscript>
        <style>{'[data-hero-loader]{display:none}'}</style>
      </noscript>
      <p className="flex items-baseline font-display text-hero leading-none font-bold tracking-(--tracking-display)">
        {/* row-reverse: o HTML do servidor já mostra "odon" */}
        <span data-loader-word className="flex flex-row-reverse">
          {LETTERS.map((letter, i) => (
            <span
              key={i}
              data-letter
              // entrada na ordem em que aparecem na tela (o, d, o, n)
              style={{ '--letter-delay': `${(LETTERS.length - 1 - i) * 80}ms` } as CSSProperties}
              className="nodo-loader-letter inline-block"
            >
              {letter}
            </span>
          ))}
        </span>
        <span className="text-accent-detail opacity-0 transition-opacity duration-standard group-data-swapped:opacity-100 group-data-swapped:delay-700">
          .
        </span>
      </p>
    </div>
  );
}
