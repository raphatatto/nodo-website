'use client';

import { useEffect } from 'react';

/**
 * Carrossel das etapas de "Como trabalhamos" no celular/tablet (abaixo de lg; 2026-12-06, pedido
 * da usuária: a seção presa travava a rolagem no celular). O deslizar é só CSS (scroll-snap no
 * `[data-process-track]`, ver `Process`); este componente acrescenta:
 * - avanço automático: a cada `EVERY` ms passa para a próxima etapa (da última volta à 1ª), só
 *   com a seção na tela, a aba visível e sem movimento reduzido;
 * - pausa de `HOLD` ms depois de a pessoa mexer (toque, roda, teclado) — ela manda;
 * - a barra de andamento (01 → 04) acompanhando a posição;
 * - foco pelo teclado no trilho (setas rolam), só quando ele é um carrossel.
 * No desktop (lg+) não faz nada: lá vale o trilho preso à rolagem (`.process-rail`).
 */

const EVERY = 4500;
const HOLD = 9000;
const MOBILE = '(width < 64rem)';
const REDUCED = '(prefers-reduced-motion: reduce)';

const isReduced = () =>
  window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';

export function ProcessCarousel() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>('[data-motion-section="process"]');
    const track = section?.querySelector<HTMLElement>('[data-process-track]');
    const bar = section?.querySelector<HTMLElement>('.process-rail-bar');
    if (!section || !track) return;

    const mobile = window.matchMedia(MOBILE);
    const items = [...track.children] as HTMLElement[];
    let visible = false;
    let pausedUntil = 0;
    let frame = 0;

    // posição de rolagem que alinha a etapa `i` ao início (respeitando o scroll-padding)
    const target = (i: number) => {
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      const left = items[i]!.getBoundingClientRect().left - track.getBoundingClientRect().left;
      return track.scrollLeft + left - pad;
    };
    const max = () => track.scrollWidth - track.clientWidth;
    const current = () => {
      if (track.scrollLeft >= max() - 2) return items.length - 1;
      let best = 0;
      items.forEach((_, i) => {
        if (Math.abs(target(i) - track.scrollLeft) < Math.abs(target(best) - track.scrollLeft)) {
          best = i;
        }
      });
      return best;
    };

    const paint = () => {
      frame = 0;
      if (!bar) return;
      if (!mobile.matches) {
        bar.style.removeProperty('scale');
        return;
      }
      const span = max();
      bar.style.scale = `${span > 0 ? Math.min(track.scrollLeft / span, 1) : 1} 1`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const setup = () => {
      if (mobile.matches) {
        track.tabIndex = 0;
        track.setAttribute('aria-label', 'Etapas — deslize para o lado');
      } else {
        track.removeAttribute('tabindex');
        track.removeAttribute('aria-label');
      }
      paint();
    };

    const hold = () => {
      pausedUntil = performance.now() + HOLD;
    };
    const interactions = ['pointerdown', 'wheel', 'keydown'] as const;
    interactions.forEach((name) => track.addEventListener(name, hold, { passive: true }));
    track.addEventListener('scroll', onScroll, { passive: true });
    mobile.addEventListener('change', setup);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
      },
      { threshold: 0.5 },
    );
    io.observe(track);

    const timer = window.setInterval(() => {
      if (!mobile.matches || !visible || isReduced() || document.hidden) return;
      if (performance.now() < pausedUntil) return;
      const next = (current() + 1) % items.length;
      track.scrollTo({ left: target(next), behavior: 'smooth' });
    }, EVERY);

    setup();

    return () => {
      window.clearInterval(timer);
      io.disconnect();
      cancelAnimationFrame(frame);
      interactions.forEach((name) => track.removeEventListener(name, hold));
      track.removeEventListener('scroll', onScroll);
      mobile.removeEventListener('change', setup);
      bar?.style.removeProperty('scale');
    };
  }, []);

  return null;
}
