'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Theme } from './Section';

/**
 * Barra do Header que se recolhe (2026-12-02, pedido da usuária).
 * Começa aberta: logo no centro, opções coladas nele, à esquerda e à direita (largura aberta fixa em
 * `lg:max-w-[61rem]` = 2 × o lado do CTA (≈ 419 px com "Why WIDOO" e "Widoo.AI"; era 57.5rem com os nomes antigos, mais curtos) + logo + respiros; ajuste se mudar `site.nav` ou o CTA). Ao rolar a página para baixo ela se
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

  /* Laterais: recortadas pela largura (a barra encolhe) e esmaecidas. O espaçamento fica no filho,
     para o recorte chegar a 0. */
  const side = cn(
    'hidden min-w-0 flex-1 overflow-hidden lg:block',
    'transition-opacity duration-standard ease-out',
    collapsed ? 'opacity-0' : 'opacity-100 delay-200',
  );

  return (
    <div
      data-theme={theme}
      data-collapsed={collapsed}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocusCapture={() => setFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false);
      }}
      className={cn(
        'pointer-events-auto mx-auto flex min-h-14 w-full max-w-layout items-center justify-between rounded-pill border border-white/15 bg-carbon/55 py-2 pr-2 pl-6 shadow-[0_1rem_2.5rem_-1rem_color-mix(in_srgb,var(--widoo-carbon)_45%,transparent)] backdrop-blur-xl backdrop-saturate-150 lg:max-w-[61rem] lg:justify-center lg:px-4',
        'transition-[max-width] duration-reveal ease-in-out',
        'data-[collapsed=true]:lg:max-w-[8.25rem]',
        className,
      )}
    >
      <div inert={collapsed} className={side}>
        <div className="flex items-center justify-end gap-1 pr-4 whitespace-nowrap">{left}</div>
      </div>
      {logo}
      <div className={cn(side, 'block flex-1 lg:block')} inert={collapsed}>
        <div className="flex items-center justify-end gap-3 whitespace-nowrap lg:justify-start lg:pl-4">
          {right}
        </div>
      </div>
    </div>
  );
}
