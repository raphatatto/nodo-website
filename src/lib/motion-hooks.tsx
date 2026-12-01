'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';

/**
 * Utilitários de motion para componentes com `motion/react` (equivalentes locais aos de
 * `@animate-ui/react/utils`, cuja licença não é padrão). Diferente do original, "reduzir
 * movimento" também vale para a preferência do site (`html[data-motion="reduced"]`, ver motion.ts).
 */

const REDUCED = '(prefers-reduced-motion: reduce)';

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener('change', onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
  return () => {
    query.removeEventListener('change', onChange);
    observer.disconnect();
  };
}

const getReduced = () =>
  window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';

/** true com prefers-reduced-motion ou `html[data-motion="reduced"]`. */
export function useShouldReduceMotion() {
  return useSyncExternalStore(subscribeReduced, getReduced, () => false);
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

/** false enquanto a aba está escondida (pausa loops de animação). */
export function usePageVisible() {
  return useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === 'visible',
    () => true,
  );
}

/** Aplica a preferência de movimento do site às animações do `motion` dentro dele. */
export function ReducedMotionConfig({ children }: { children: ReactNode }) {
  const reduce = useShouldReduceMotion();
  return <MotionConfig reducedMotion={reduce ? 'always' : 'never'}>{children}</MotionConfig>;
}
