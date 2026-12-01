'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Pilha de telas na rolagem (pedido da usuária, 2026-12-01; mecanismo estudado em
 * darkroom.engineering): a tela de baixo (`under`) para no lugar quando o fim dela chega ao pé da
 * janela, e a de cima (`over`) entra por cima, ocupando a tela inteira, revelada de baixo para
 * cima por um `clip-path` preso à rolagem (cortina linear, sem easing — como no original).
 *
 * Tudo é CSS de rolagem (`view-timeline` + `animation-timeline`, regras `.scroll-stack` em
 * globals.css). Este componente só mede a altura da tela de baixo (`--under-h`, para ela parar
 * pela base) e liga `data-ready`. Sem JS, sem suporte a `animation-timeline` (Firefox hoje) ou com
 * movimento reduzido (sistema ou `html[data-motion="reduced"]`), as duas seções seguem em fluxo
 * normal, uma depois da outra. Rolagem nativa, sem pin por JS.
 */
export function ScrollStack({ under, over }: { under: ReactNode; over: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const base = root?.querySelector<HTMLElement>(':scope > .scroll-stack-under');
    if (!root || !base || !CSS.supports('animation-timeline: view()')) return;

    const observer = new ResizeObserver(([entry]) => {
      // altura da borda (inclui padding), arredondada para não tremer em subpixel
      const height = entry?.borderBoxSize[0]?.blockSize ?? base.offsetHeight;
      root.style.setProperty('--under-h', `${Math.round(height)}px`);
      root.dataset.ready = '';
    });
    observer.observe(base);

    return () => {
      observer.disconnect();
      delete root.dataset.ready;
      root.style.removeProperty('--under-h');
    };
  }, []);

  return (
    <div ref={ref} data-motion-section="scroll-stack" className="scroll-stack">
      <div className="scroll-stack-under">{under}</div>
      <div data-stack-track className="scroll-stack-track">
        <div className="scroll-stack-frame">{over}</div>
      </div>
    </div>
  );
}
