'use client';

import { useEffect, useRef } from 'react';

/**
 * Entrada da imagem do aperto de mão (`ContactCta` da Home), pedido da usuária em 2026-12-01: a
 * imagem aparece aos poucos ao entrar na tela — abre do centro (a pegada) para os braços, saindo
 * de um desfoque e de um leve zoom. As transições são CSS (`.handshake[data-pending]` em
 * globals.css); aqui só se marca "pendente" quando a imagem ainda está fora da tela e se tira a
 * marca quando ela chega. O HTML do servidor é a imagem inteira: sem JS, com movimento reduzido ou
 * com a imagem já na tela (âncora, recarga), nada fica escondido.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';

export function HandshakeReveal() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const figure = ref.current?.parentElement;
    if (!figure) return;
    const reduced =
      window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';
    if (reduced || figure.getBoundingClientRect().top < window.innerHeight) return;

    figure.dataset.pending = '';
    // Posição direta (getBoundingClientRect não sofre o clip-path; o IntersectionObserver sofre
    // e nunca via a imagem fechada). Abre quando o topo dela passa de 80% da janela.
    let frame = 0;
    const check = () => {
      frame = 0;
      if (figure.getBoundingClientRect().top > window.innerHeight * 0.8) return;
      delete figure.dataset.pending;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      delete figure.dataset.pending;
    };
  }, []);

  return <span ref={ref} hidden />;
}
