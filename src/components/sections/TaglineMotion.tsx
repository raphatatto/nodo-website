'use client';

import { useEffect } from 'react';

/**
 * Coreografia da faixa da frase (`Tagline`), pedido da usuária em 2026-12-01: entrada em camadas,
 * lenta e suave, no estilo de sites editoriais.
 * 1. O vídeo emerge de um leve zoom (1,16 → 1) com fade; o véu de leitura acompanha.
 * 2. A linha fina cresce da esquerda e o rótulo desliza para dentro.
 * 3. As palavras da frase sobem da máscara, uma a uma, saindo de um desfoque; por fim o ponto azul
 *    "estoura" com um pequeno rebote.
 * 4. Contínuo, atrelado à rolagem: vídeo e texto andam em velocidades diferentes (parallax), o que
 *    dá profundidade sem mexer na rolagem nativa.
 * Os ganchos são `data-tl="…"` no `Tagline`. O HTML do servidor está completo e visível: sem JS, com
 * movimento reduzido (sistema ou `html[data-motion="reduced"]`) ou se a biblioteca falhar, nada
 * se move. Se a faixa já está na tela quando o script chega (âncora, recarga), a entrada é pulada —
 * só o parallax vale —, para não piscar.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';

const isReduced = () =>
  window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';

export function TaglineMotion() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>('[data-motion-section="tagline"]');
    if (!section || isReduced()) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    // Só mexe no DOM depois que o React hidratou: alterar a faixa antes disso gera erro de
    // hidratação (mesma regra do `ScrollMotion`).
    const idleApi = window as Partial<Pick<Window, 'requestIdleCallback' | 'cancelIdleCallback'>>;
    let idle: number | undefined;
    let timer: number | undefined;
    const afterHydration = new Promise<void>((resolve) => {
      const whenIdle = () => {
        if (idleApi.requestIdleCallback) {
          idle = idleApi.requestIdleCallback(() => resolve(), { timeout: 1500 });
        } else {
          timer = window.setTimeout(resolve, 200);
        }
      };
      if (document.readyState === 'complete') whenIdle();
      else window.addEventListener('load', whenIdle, { once: true });
    });

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger'), afterHydration])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || isReduced()) return;
        gsap.registerPlugin(ScrollTrigger);
        const parts = (name: string) => section.querySelectorAll(`[data-tl="${name}"]`);
        const scrub = { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true };

        ctx = gsap.context(() => {
          // contínuo: vale mesmo com a faixa já na tela
          gsap.fromTo(
            parts('drift'),
            { yPercent: -4 },
            { yPercent: 4, ease: 'none', scrollTrigger: scrub },
          );
          gsap.fromTo(
            parts('heading'),
            { yPercent: 8 },
            { yPercent: -8, ease: 'none', scrollTrigger: scrub },
          );

          if (section.getBoundingClientRect().top < window.innerHeight * 0.78) return;

          gsap
            .timeline({
              defaults: { ease: 'expo.out' },
              scrollTrigger: { trigger: section, start: 'top 78%', once: true },
            })
            .from(parts('media'), { scale: 1.16, duration: 2.8 }, 0)
            .from(parts('media'), { opacity: 0, duration: 1.4, ease: 'power2.out' }, 0)
            .from(parts('veil'), { opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
            .from(parts('rule'), { scaleX: 0, duration: 1.5 }, 0.5)
            .from(parts('label'), { opacity: 0, x: -14, duration: 1.3 }, 0.6)
            .from(
              parts('word'),
              {
                yPercent: 115,
                rotate: 3,
                opacity: 0,
                filter: 'blur(14px)',
                transformOrigin: 'left bottom',
                duration: 1.6,
                stagger: 0.14,
                clearProps: 'filter',
              },
              0.7,
            )
            .from(
              parts('dot'),
              { scale: 0, transformOrigin: '50% 75%', duration: 0.9, ease: 'back.out(3)' },
              '>-0.55',
            );
        }, section);
      })
      .catch(() => {
        // sem a biblioteca: a faixa fica parada, completa
      });

    // "Reduzir movimento" ligado no meio da visita: desfaz tudo e deixa visível
    const onPreference = () => {
      if (isReduced()) ctx?.revert();
    };
    const query = window.matchMedia(REDUCED);
    query.addEventListener('change', onPreference);
    const observer = new MutationObserver(onPreference);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });

    return () => {
      cancelled = true;
      if (idle !== undefined) idleApi.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
      query.removeEventListener('change', onPreference);
      observer.disconnect();
      ctx?.revert();
    };
  }, []);

  return null;
}
