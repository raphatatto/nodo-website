'use client';

import { useEffect } from 'react';
import 'aos/dist/aos.css';

/**
 * Animações de entrada atreladas à rolagem, com a biblioteca AOS (Animate On Scroll).
 *
 * O HTML do servidor não tem `data-aos`: os componentes usam os ganchos de motion do projeto
 * (`data-reveal`, `data-reveal-line`, `data-media`) e este componente os converte em atributos
 * do AOS no navegador. Assim:
 * - sem JS, com movimento reduzido (sistema ou `html[data-motion="reduced"]`) ou se a biblioteca
 *   falhar, nada fica escondido;
 * - só anima o que ainda está abaixo da dobra: o que já foi pintado na tela não pisca
 *   (some e volta) quando o script chega;
 * - o Hero nunca é animado (o h1 do Hero nunca é escondido).
 *
 * `data-reveal` aceita `up` (padrão), `down`, `left`, `right` e `fade`. Irmãos com gancho no
 * mesmo pai entram em cascata (até 3 passos de 90 ms).
 */

const HOOKS = '[data-reveal], [data-reveal-line], [data-media]';
const MARK = 'data-scroll-reveal';
const REDUCED = '(prefers-reduced-motion: reduce)';
const STAGGER = 90;
const MAX_STEPS = 3;

const ANIMATION: Record<string, string> = {
  up: 'fade-up',
  down: 'fade-down',
  left: 'fade-left',
  right: 'fade-right',
  fade: 'fade',
};

const isReduced = () =>
  window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';

function animationFor(el: HTMLElement) {
  if (el.hasAttribute('data-media')) return 'fade';
  return ANIMATION[el.dataset.reveal ?? ''] ?? 'fade-up';
}

/** Marca os ganchos ainda não vistos; devolve se marcou algum. */
function prepare(root: ParentNode) {
  let added = false;
  const fold = window.innerHeight;
  root.querySelectorAll<HTMLElement>(HOOKS).forEach((el) => {
    if (el.hasAttribute(MARK)) return;
    el.setAttribute(MARK, '');
    if (el.closest('[data-motion-section="hero"]')) return;
    // já visível (ou acima): fica como está
    if (el.getBoundingClientRect().top < fold) return;

    const siblings = el.parentElement
      ? Array.from(el.parentElement.children).filter((c) => c.matches(HOOKS))
      : [];
    const step = Math.min(Math.max(siblings.indexOf(el), 0), MAX_STEPS);

    el.dataset.aos = animationFor(el);
    if (step) el.dataset.aosDelay = String(step * STAGGER);
    added = true;
  });
  return added;
}

/** Desfaz tudo: elementos visíveis, sem atributos do AOS. */
function reset() {
  document.querySelectorAll<HTMLElement>(`[${MARK}]`).forEach((el) => {
    el.removeAttribute(MARK);
    el.removeAttribute('data-aos');
    el.removeAttribute('data-aos-delay');
    el.classList.remove('aos-init', 'aos-animate');
  });
}

export function ScrollReveal() {
  useEffect(() => {
    let cancelled = false;
    let aos: Aos.Aos | null = null;
    let pending = 0;

    const scan = () => {
      pending = 0;
      if (!aos || isReduced()) return;
      if (prepare(document)) aos.refreshHard();
    };
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(scan);
    };

    // conteúdo que chega depois (navegação entre páginas, streaming do Suspense)
    const content = new MutationObserver(schedule);
    // "Reduzir movimento" ligado/desligado no meio da visita
    const preference = new MutationObserver(() => (isReduced() ? reset() : schedule()));
    const query = window.matchMedia(REDUCED);
    const onQuery = () => (isReduced() ? reset() : schedule());

    // Só mexe no DOM depois que o React hidratou tudo: as seções chegam por streaming (Suspense) e
    // hidratam depois deste efeito; alterar atributos delas antes gera erro de hidratação.
    // Espera o `load` e um momento ocioso (Safari não tem requestIdleCallback).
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

    void Promise.all([import('aos'), afterHydration])
      .then(([{ default: lib }]) => {
        if (cancelled) return;
        aos = lib;
        prepare(document);
        lib.init({
          once: true,
          duration: 700,
          easing: 'ease-out-cubic',
          offset: 80,
          disable: isReduced,
        });
        content.observe(document.body, { childList: true, subtree: true });
        preference.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-motion'],
        });
        query.addEventListener('change', onQuery);
      })
      .catch(() => {
        // sem a biblioteca: a página segue sem animação
        reset();
      });

    return () => {
      cancelled = true;
      if (idle !== undefined) idleApi.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
      cancelAnimationFrame(pending);
      content.disconnect();
      preference.disconnect();
      query.removeEventListener('change', onQuery);
      reset();
    };
  }, []);

  return null;
}
