'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';

const REDUCED = '(prefers-reduced-motion: reduce)';

/**
 * Wordmark provisório `widoo.` em texto (DS §04).
 * Substituir pelo SVG definitivo em public/brand/ quando aprovado.
 * Leva à Home; já na Home, sobe até o topo (o hero) — rolagem suave, ou direta com movimento
 * reduzido (2026-12-01, pedido da usuária: um link para a mesma página não rolava).
 */
export function Logo({ className }: { className?: string }) {
  const pathname = usePathname();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // nova aba / janela: deixa o navegador agir
    if (
      pathname !== '/' ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    const reduced =
      window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    if (window.location.hash) history.replaceState(null, '', '/');
  };

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="WIDOO — página inicial"
      className={cn(
        'inline-flex min-h-control items-center font-display text-[1.75rem] leading-none font-bold tracking-(--tracking-display)',
        className,
      )}
    >
      widoo<span className="text-accent-detail">.</span>
    </Link>
  );
}
