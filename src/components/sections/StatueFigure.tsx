'use client';

import Image from 'next/image';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { cn } from '@/lib/cn';

/**
 * Estátua de dados — /studio, "Nossa visão" (pedido do usuário, 2026-12-01; no lugar do The Knot).
 *
 * Duas camadas:
 * - vídeo em loop gerado no Higgsfield a partir da imagem: a faixa de código nos olhos flui e a luz
 *   passa pelo metal, com a cabeça parada (`statue-loop.mp4`);
 * - inclinação 3D no código: a cabeça "olha" para o cursor em todas as direções (rotateX/rotateY
 *   com perspectiva, suavizado), e um brilho acompanha o lado para onde ela vira. Com o mouse
 *   parado, ela oscila de leve sozinha.
 * O fundo preto da imagem some no Carbon da seção (`mix-blend-lighten` + máscara radial nas bordas).
 * Sem JS, com movimento reduzido ou Save-Data: só a imagem parada. Toque: vídeo, sem inclinação.
 * Só anima com a figura na tela e a aba visível.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';
const FINE_POINTER = '(hover: hover) and (pointer: fine)';
/** Inclinação máxima (graus) para os lados e para cima/baixo. */
const MAX_Y = 14;
const MAX_X = 10;
/** Suavização atrás do ponteiro (fração por quadro) e a mais lenta da oscilação sozinha. */
const EASE = 0.08;
const IDLE_EASE = 0.03;
/** Sem mover o mouse por este tempo (ms), a cabeça volta a oscilar sozinha. */
const IDLE_AFTER = 2400;
const IDLE_PERIOD = 8;

const POSTER = '/images/studio/statue.webp';
const VIDEO = '/images/studio/statue-loop.mp4';

type Mode = 'off' | 'pointer' | 'touch';

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(REDUCED), window.matchMedia(FINE_POINTER)];
  queries.forEach((q) => q.addEventListener('change', onChange));
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
  return () => {
    queries.forEach((q) => q.removeEventListener('change', onChange));
    observer.disconnect();
  };
}

const getMode = (): Mode => {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (
    window.matchMedia(REDUCED).matches ||
    document.documentElement.dataset.motion === 'reduced' ||
    connection?.saveData
  ) {
    return 'off';
  }
  return window.matchMedia(FINE_POINTER).matches ? 'pointer' : 'touch';
};

export function StatueFigure({ className }: { className?: string }) {
  const mode = useSyncExternalStore(subscribe, getMode, (): Mode => 'off');
  const rootRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    if (mode !== 'pointer' || !root || !tilt) return;

    let target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let lastMove = -Infinity;
    let raf = 0;
    let visible = false;

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      // posição do cursor em relação ao centro da figura, normalizada pela metade da tela
      const nx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      const ny = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
      target = { x: Math.max(-1, Math.min(1, nx)), y: Math.max(-1, Math.min(1, ny)) };
      lastMove = performance.now();
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible || document.visibilityState !== 'visible') return;
      const idle = now - lastMove > IDLE_AFTER;
      const goal = idle
        ? {
            x: Math.sin((now / 1000 / IDLE_PERIOD) * Math.PI * 2) * 0.45,
            y: Math.sin((now / 1000 / IDLE_PERIOD) * Math.PI * 4) * 0.2,
          }
        : target;
      const k = idle ? IDLE_EASE : EASE;
      current.x += (goal.x - current.x) * k;
      current.y += (goal.y - current.y) * k;
      tilt.style.setProperty('--ry', `${(current.x * MAX_Y).toFixed(3)}deg`);
      tilt.style.setProperty('--rx', `${(-current.y * MAX_X).toFixed(3)}deg`);
      tilt.style.setProperty('--gx', `${(50 + current.x * 30).toFixed(2)}%`);
      tilt.style.setProperty('--gy', `${(40 + current.y * 30).toFixed(2)}%`);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      start();
    });
    io.observe(root);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', start);
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', start);
      cancelAnimationFrame(raf);
    };
  }, [mode]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      // o blend fica aqui fora: a perspectiva isola o grupo, e o preto do vídeo precisa clarear
      // contra o Carbon da seção (dentro, ele só via o fundo transparente da própria caixa)
      className={cn(
        'relative aspect-[4/5] w-full mix-blend-lighten [perspective:1100px]',
        className,
      )}
    >
      <div
        ref={tiltRef}
        className="absolute inset-0 [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [mask-image:radial-gradient(ellipse_50%_52%_at_52%_46%,#000_45%,transparent_100%)] will-change-transform"
      >
        {/* recorte no busto: a imagem é horizontal com a cabeça à direita */}
        <Image
          src={POSTER}
          alt=""
          fill
          sizes="(min-width: 1024px) 40vw, 90vw"
          className="object-cover object-[72%_35%]"
        />
        {mode !== 'off' ? (
          <video
            className="absolute inset-0 size-full object-cover object-[72%_35%]"
            src={VIDEO}
            poster={POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        ) : null}
        {/* brilho que segue o lado para onde a cabeça vira (valor artístico pontual) */}
        {mode === 'pointer' ? (
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--gx,50%)_var(--gy,40%),rgb(166_189_241/0.16),transparent_45%)] mix-blend-screen" />
        ) : null}
      </div>
    </div>
  );
}
