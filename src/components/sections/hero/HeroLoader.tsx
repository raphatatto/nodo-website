'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';

/**
 * Loader do Hero (pedido da usuária, 2026-12-01): os vídeos demoravam a baixar e a animação
 * travava. A tela Carbon mostra "widoo." entrando letra a letra (2026-12-02: a marca virou Widoo
 * e a troca de letras "oodiw → widoo" saiu, pedido da usuária) e o loader sai quando o vídeo do Hero está baixado (`data-hero-video-ready`,
 * publicado pelo `LoopVideo` das mãos) e o do Metal Human (`data-metal-human-ready` no <html>,
 * publicado pelo `MetalHumanVideo`, que baixa desde a abertura — 2026-12-01, pedido da usuária). Ao sair, marca `data-hero-loaded` no Hero.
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
      .find((a) => (a as CSSAnimation).animationName === 'widoo-loader-failsafe');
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

    timers.push(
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
      // cores fixas da marca: o loader fica dentro da faixa clara, onde `text-fg` seria Carbon (sumia no fundo)
      className="widoo-loader group fixed inset-0 z-50 grid place-items-center bg-carbon text-paper transition-opacity duration-scene ease-out data-done:opacity-0"
    >
      {/* sem JS o loader nem aparece */}
      <noscript>
        <style>{'[data-hero-loader]{display:none}'}</style>
      </noscript>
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
    </div>
  );
}
