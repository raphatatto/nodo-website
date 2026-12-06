'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Theme } from './Section';

/**
 * Barra do Header que se recolhe (2026-12-02, pedido da usuária).
 * Começa aberta: logo entre as opções, à esquerda e à direita, com a largura do conteúdo (medida em
 * `--bar-open` desde 2026-12-06; antes era fixa e os lados iguais deixavam um vazio à esquerda).
 * Ao rolar a página para baixo ela se
 * recolhe, com transição fluida, e fica só o logo; ao rolar para cima, ao passar o cursor ou ao
 * focar nela com o teclado, abre de novo. Só em lg+ (desde 2026-12-02, com 4 itens no menu a barra aberta não cabe em tablet; abaixo de lg a barra é logo + botão do menu).
 * Sem JS ou antes de hidratar, fica aberta. Com movimento reduzido as durações (`duration-*`) são
 * 0 e a troca é instantânea. As laterais recolhidas ficam `inert` (fora da ordem de foco).
 */

/** Só recolhe depois de rolar isto (px): perto do topo a barra fica sempre aberta. */
const TOP = 80;
/** Rolagem mínima (px) numa direção para valer como "descendo" ou "subindo". */
const STEP = 6;
const DESKTOP = '(min-width: 1024px)';

type Props = {
  theme: Theme;
  /** Classes extras do contêiner (a entrada animada da Home). */
  className?: string;
  left: ReactNode;
  logo: ReactNode;
  right: ReactNode;
};

export function HeaderBar({ theme, className, left, logo, right }: Props) {
  const [down, setDown] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const collapsed = down && !hover && !focus;

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP);
    let last = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (!desktop.matches || y < TOP) {
        setDown(false);
        last = y;
        return;
      }
      const dy = y - last;
      if (dy > STEP) {
        setDown(true);
        last = y;
      } else if (dy < -STEP) {
        setDown(false);
        last = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    desktop.addEventListener('change', update);
    return () => {
      window.removeEventListener('scroll', onScroll);
      desktop.removeEventListener('change', update);
      cancelAnimationFrame(frame);
    };
  }, []);

  /*
   * Largura aberta = a do conteúdo (2026-12-06, pedido da usuária: a barra larga deixava um vazio à
   * esquerda, já que os dois lados tinham a mesma largura para centrar o logo). Medida aqui e posta
   * em `--bar-open`, o `max-width` que a transição de recolher usa; acompanha fontes e textos.
   */
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const parts = [...bar.querySelectorAll<HTMLElement>('[data-bar-part]')];
    const measure = () => {
      const style = getComputedStyle(bar);
      const chrome =
        parseFloat(style.paddingLeft) +
        parseFloat(style.paddingRight) +
        parseFloat(style.borderLeftWidth) +
        parseFloat(style.borderRightWidth);
      const content = parts.reduce((sum, el) => sum + el.offsetWidth, 0);
      bar.style.setProperty('--bar-open', `${Math.ceil(content + chrome)}px`);
      // recolhida: só o logo (acompanha o tamanho dele)
      const logo = bar.querySelector<HTMLElement>('[data-bar-logo]');
      if (logo) bar.style.setProperty('--bar-closed', `${Math.ceil(logo.offsetWidth + chrome)}px`);
    };
    const observer = new ResizeObserver(measure);
    parts.forEach((el) => observer.observe(el));
    measure();
    return () => observer.disconnect();
  }, []);

  /* Laterais: largura do conteúdo, recortadas quando a barra encolhe e esmaecidas. O espaçamento
     fica no filho, para o recorte chegar a 0. */
  const side = cn(
    'hidden min-w-0 flex-initial overflow-hidden lg:block',
    'transition-opacity duration-standard ease-out',
    collapsed ? 'opacity-0' : 'opacity-100 delay-200',
  );

  return (
    <div
      ref={barRef}
      data-theme={theme}
      data-collapsed={collapsed}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocusCapture={() => setFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false);
      }}
      className={cn(
        // cantos de 16 px (2026-12-06, pedido da usuária: "um pouco mais quadrado" que a cápsula;
        // o DS só tem 8 px e pill). Valor artístico pontual.
        'pointer-events-auto mx-auto flex min-h-14 w-full max-w-layout items-center justify-between rounded-[1rem] border border-white/15 bg-carbon/55 py-2 pr-2 pl-6 shadow-[0_1rem_2.5rem_-1rem_color-mix(in_srgb,var(--widoo-carbon)_45%,transparent)] backdrop-blur-md backdrop-saturate-150 lg:max-w-(--bar-open,61rem) lg:justify-center lg:px-2',
        'transition-[max-width] duration-reveal ease-in-out',
        'data-[collapsed=true]:lg:max-w-(--bar-closed,8.25rem)',
        className,
      )}
    >
      <div inert={collapsed} className={side}>
        <div data-bar-part className="flex w-max items-center gap-1 pr-4 whitespace-nowrap">
          {left}
        </div>
      </div>
      <div data-bar-part data-bar-logo className="flex shrink-0">
        {logo}
      </div>
      <div className={cn(side, 'block flex-1 lg:flex-initial')} inert={collapsed}>
        <div
          data-bar-part
          className="flex items-center justify-end gap-3 whitespace-nowrap lg:w-max lg:justify-start lg:pl-4"
        >
          {right}
        </div>
      </div>
    </div>
  );
}
