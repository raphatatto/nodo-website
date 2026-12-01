'use client';

import { useEffect } from 'react';

/**
 * Animações atreladas à rolagem, com GSAP + ScrollTrigger (+ SplitText). Substituiu o AOS em
 * 2026-11-30 (pedido da usuária: animações de rolagem no estilo React Bits / Codrops / Aceternity).
 *
 * O HTML do servidor não tem estado escondido: os componentes só marcam os ganchos do projeto e
 * este componente dá a cada um o seu efeito no navegador.
 * - `data-reveal-line`: a linha sobe dentro da máscara do pai (`overflow-y-clip`), em cascata no
 *   mesmo título.
 * - `data-reveal`: `up` (padrão) · `down` · `left` · `right` · `fade` entram uma vez; irmãos em
 *   cascata. `words`: as palavras acendem conforme a rolagem (scrub), estilo "scroll reveal".
 * - `data-media`: a imagem se revela por máscara (clip-path) com leve zoom de volta.
 * - `data-parallax="<%>"`: desloca o elemento ±N% da própria altura enquanto atravessa a tela.
 * - `data-draw` (path com pathLength=1): o traço se desenha.
 * - `data-progress-fill="<0–1>"`: a barra cresce desse valor até cheia enquanto o item passa.
 *
 * Regras: sem JS, com movimento reduzido (sistema ou `html[data-motion="reduced"]`) ou se a
 * biblioteca falhar, tudo fica visível e parado. O Hero nunca é animado (o h1 nunca some) e o
 * que já está na tela não pisca quando o script chega. Rolagem nativa: nada de scroll hijacking.
 */

type Lib = {
  gsap: typeof import('gsap').gsap;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
  SplitText: typeof import('gsap/SplitText').SplitText;
};
type Ctx = ReturnType<Lib['gsap']['context']>;

const HOOKS =
  '[data-reveal], [data-reveal-line], [data-media], [data-parallax], [data-draw], [data-progress-fill]';
const REDUCED = '(prefers-reduced-motion: reduce)';
const STAGGER = 0.09;
const MAX_STEPS = 3;

const OFFSET: Record<string, { x?: number; y?: number }> = {
  up: { y: 40 },
  down: { y: -40 },
  left: { x: 40 },
  right: { x: -40 },
  fade: {},
};

const isReduced = () =>
  window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';

/** Posição do elemento entre os irmãos com o mesmo gancho (cascata limitada). */
function step(el: Element, selector: string, root: Element | null = el.parentElement) {
  if (!root) return 0;
  const index = Array.from(root.querySelectorAll(selector)).indexOf(el);
  return Math.min(Math.max(index, 0), MAX_STEPS);
}

/**
 * Posição de gatilho do ScrollTrigger (`"<borda> <pct>%"`). Dentro da tela de baixo de uma
 * `ScrollUncover` ativa (sticky), o elemento só aparece quando a tela de cima sai de cima dele:
 * aí devolve uma função com a posição de rolagem equivalente, recalculada a cada refresh.
 * - parte visível já na 1ª tela (v < altura da janela): vale quando a borda que descobre passou
 *   (100 − pct)% da janela além do elemento — o mesmo "quanto já apareceu" do gatilho normal;
 * - abaixo da 1ª tela: depois que a tela solta, ele rola normal, só que deslocado pelo curso do
 *   sticky.
 */
function at(trigger: Element, edge: 'top' | 'bottom', pct: number) {
  const under = trigger.closest<HTMLElement>('.scroll-uncover-under');
  const track = under?.parentElement;
  if (!under || !track || getComputedStyle(under).position !== 'sticky') return `${edge} ${pct}%`;
  return () => {
    const vh = window.innerHeight;
    const rect = trigger.getBoundingClientRect();
    // posição dentro da tela de baixo: não muda com o sticky (os dois andam juntos)
    const v = (edge === 'top' ? rect.top : rect.bottom) - under.getBoundingClientRect().top;
    // rolagem em que a tela de cima termina de sair (a de baixo solta)
    const release =
      track.getBoundingClientRect().top + window.scrollY + track.offsetHeight - under.offsetHeight;
    return v < vh ? release - v + (1 - pct / 100) * vh : release + v - (pct / 100) * vh;
  };
}

/** Cria as animações de um elemento; devolve o contexto (para desfazer) ou null se não anima. */
function animate(el: HTMLElement, { gsap, SplitText }: Lib): Ctx | null {
  if (el.closest('[data-motion-section="hero"]')) return null;
  const inView = el.getBoundingClientRect().top < window.innerHeight;

  // efeitos contínuos (scrub): dependem só da posição, valem mesmo já na tela
  if (el.hasAttribute('data-parallax')) {
    const amount = Number.parseFloat(el.dataset.parallax ?? '') || 6;
    return gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: -amount },
        {
          yPercent: amount,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    });
  }
  if (el.hasAttribute('data-progress-fill')) {
    const from = Number.parseFloat(el.dataset.progressFill ?? '') || 0;
    return gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: from },
        {
          scaleX: 1,
          ease: 'none',
          transformOrigin: 'left center',
          scrollTrigger: {
            trigger: el.closest('li') ?? el,
            start: 'top 75%',
            end: 'bottom 75%',
            scrub: true,
          },
        },
      );
    });
  }

  // entradas: o que já está na tela fica como está
  if (inView) return null;

  if (el.hasAttribute('data-reveal-line')) {
    const heading = el.closest('h1, h2, h3') ?? el.parentElement ?? el;
    return gsap.context(() => {
      gsap.from(el, {
        yPercent: 110,
        rotate: 2.5,
        transformOrigin: 'left bottom',
        duration: 1.2,
        ease: 'expo.out',
        delay: step(el, '[data-reveal-line]', heading) * STAGGER,
        scrollTrigger: { trigger: heading, start: at(heading, 'top', 88), once: true },
      });
    });
  }

  if (el.hasAttribute('data-media')) {
    const inner = el.querySelector<HTMLElement>('[data-parallax]');
    return gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: at(el, 'top', 85), once: true },
      });
      tl.fromTo(
        el,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.4,
          ease: 'expo.inOut',
          clearProps: 'clipPath',
        },
      );
      // `scale` no wrapper do parallax (o yPercent dele segue independente)
      if (inner) tl.from(inner, { scale: 1.25, duration: 1.8, ease: 'expo.out' }, 0);
    });
  }

  if (el.hasAttribute('data-draw')) {
    return gsap.context(() => {
      gsap.fromTo(
        el,
        { strokeDasharray: 1, strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1.8,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: el, start: at(el, 'top', 85), once: true },
        },
      );
    });
  }

  const mode = el.dataset.reveal ?? 'up';
  if (mode === 'words') {
    return gsap.context(() => {
      const split = SplitText.create(el, { type: 'words', aria: 'auto' });
      gsap.fromTo(
        split.words,
        { opacity: 0.15 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.05,
          scrollTrigger: {
            trigger: el,
            start: at(el, 'top', 85),
            end: at(el, 'bottom', 55),
            scrub: true,
          },
        },
      );
    });
  }

  return gsap.context(() => {
    gsap.from(el, {
      ...(OFFSET[mode] ?? OFFSET.up),
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      delay: step(el, '[data-reveal]') * STAGGER,
      scrollTrigger: { trigger: el, start: at(el, 'top', 90), once: true },
    });
  });
}

export function ScrollMotion() {
  useEffect(() => {
    let cancelled = false;
    let lib: Lib | null = null;
    let pending = 0;
    let refreshTimer: number | undefined;
    // elemento → contexto (null = visto e deixado parado)
    const active = new Map<HTMLElement, Ctx | null>();

    const refreshSoon = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => lib?.ScrollTrigger.refresh(), 150);
    };

    const revertAll = () => {
      active.forEach((ctx) => ctx?.revert());
      active.clear();
    };

    const scan = () => {
      pending = 0;
      if (!lib || isReduced()) return;
      let changed = false;
      // conteúdo que saiu (navegação entre páginas)
      active.forEach((ctx, el) => {
        if (el.isConnected) return;
        ctx?.revert();
        active.delete(el);
        changed = true;
      });
      document.querySelectorAll<HTMLElement>(HOOKS).forEach((el) => {
        if (active.has(el)) return;
        const ctx = animate(el, lib!);
        active.set(el, ctx);
        if (ctx) changed = true;
      });
      if (changed) refreshSoon();
    };
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(scan);
    };
    const onPreference = () => (isReduced() ? revertAll() : schedule());

    // conteúdo que chega depois (navegação, streaming do Suspense)
    const content = new MutationObserver(schedule);
    // "Reduzir movimento" ligado/desligado no meio da visita
    const preference = new MutationObserver(onPreference);
    const query = window.matchMedia(REDUCED);
    // a altura da página muda (accordion de Serviços, imagens): recalcula os gatilhos
    const resize = new ResizeObserver(refreshSoon);

    // Só mexe no DOM depois que o React hidratou tudo: as seções chegam por streaming (Suspense) e
    // hidratam depois deste efeito; alterar atributos delas antes gera erro de hidratação.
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

    void Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('gsap/SplitText'),
      afterHydration,
    ])
      .then(([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger, SplitText);
        ScrollTrigger.config({ ignoreMobileResize: true });
        lib = { gsap, ScrollTrigger, SplitText };
        scan();
        content.observe(document.body, { childList: true, subtree: true });
        preference.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-motion'],
        });
        query.addEventListener('change', onPreference);
        resize.observe(document.body);
      })
      .catch(() => {
        // sem a biblioteca: a página segue sem animação
        revertAll();
      });

    return () => {
      cancelled = true;
      if (idle !== undefined) idleApi.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
      window.clearTimeout(refreshTimer);
      cancelAnimationFrame(pending);
      content.disconnect();
      preference.disconnect();
      resize.disconnect();
      query.removeEventListener('change', onPreference);
      revertAll();
    };
  }, []);

  return null;
}
