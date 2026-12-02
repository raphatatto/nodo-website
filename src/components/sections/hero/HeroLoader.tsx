'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

/**
 * Loader do Hero (pedido da usuária, 2026-12-01): os vídeos demoravam a baixar e a animação
 * travava. A tela Carbon mostra "odon" (nodo de trás para frente); as letras trocam de lugar
 * até formar "nodo." e o loader sai quando o vídeo do Hero está baixado (`data-hero-video-ready`,
 * publicado pelo `LoopVideo` das mãos) e o do Metal Human (`data-metal-human-ready` no <html>,
 * publicado pelo `MetalHumanVideo`, que baixa desde a abertura — 2026-12-01, pedido da usuária). Ao sair, marca `data-hero-loaded` no Hero.
 *
 * Nunca prende a página: sai até MAX ms depois da abertura (só com CSS, some sozinho em 12 s —
 * `.nodo-loader`). O vídeo das mãos só começa a tocar quando o loader sai (`LoopVideo`), então a
 * 1ª volta é vista desde o começo.
 * Sem JS, com movimento reduzido ou Save-Data: não aparece (o Hero fica no pôster).
 * Enquanto está na tela, a entrada do Header/Hero espera (`data-active`, ver globals.css).
 * Decorativo (`aria-hidden`): o conteúdo continua acessível por baixo.
 */

const LETTERS = ['n', 'o', 'd', 'o'];
/** Quando as letras trocam de lugar (ms) e quanto dura a troca. */
const SWAP_AT = 1000;
const SWAP = 950;
/** Tempo mínimo na tela (a sequência inteira, ms). */
const MIN = SWAP_AT + SWAP + 500;
/**
 * Prazo máximo contado da abertura da página (ms) — o mesmo atraso da trava só-CSS
 * (`.nodo-loader` em globals.css). Ao mudar um, mude o outro.
 */
const MAX = 12000;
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
    // a seção do topo da Home (desde 2026-12-01, a faixa das mãos)
    const hero = root?.closest<HTMLElement>('section');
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

    /*
     * JS lento (rede ruim, 1º acesso sem cache): a trava só-CSS pode já ter escondido o loader antes
     * de o script chegar. Aí não há o que esperar — libera o vídeo na hora, senão o loader seguiria
     * "ativo" invisível e a faixa ficaria vazia. Se ainda não disparou, o JS assume o controle.
     */
    const failsafe = root
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName === 'nodo-loader-failsafe');
    const elapsed = performance.now();
    if (!motionAllowed() || elapsed >= MAX - FADE) {
      finish(false);
      return;
    }
    failsafe?.cancel();
    root.dataset.active = '';

    // os dois vídeos: as mãos (aqui) e o Metal Human (seção do robô; sem o vídeo dele na página —
    // ex.: outra página —, não espera)
    const html = document.documentElement;
    const ready = () =>
      hero.dataset.heroVideoReady !== undefined &&
      (html.dataset.metalHumanReady !== undefined ||
        !document.querySelector('[data-metal-human] video'));
    const check = () => {
      if (minDone && ready()) finish(true);
    };
    const observer = new MutationObserver(check);
    observer.observe(hero, {
      attributes: true,
      attributeFilter: ['data-hero-video-ready'],
    });
    observer.observe(html, {
      attributes: true,
      attributeFilter: ['data-metal-human-ready'],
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
      window.setTimeout(() => finish(true), Math.max(MIN, MAX - elapsed)),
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
