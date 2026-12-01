'use client';

import { useEffect } from 'react';

/**
 * Entrada de "Como trabalhamos" (`Process`), pedidos da usuária em 2026-12-01: não parecer um PDF
 * e não depender da rolagem — a coreografia toca sozinha, de uma vez, assim que a seção chega na
 * tela (o primeiro scroll até ela basta).
 * 1. Rótulo desliza; as palavras do título sobem da máscara, uma a uma.
 * 2. Os filetes tracejados das colunas descem do topo (planta técnica).
 * 3. A trilha da linha do tempo se desenha de "Idea" até "Impact"; a barra Navy corre por ela e,
 *    a cada nó que alcança, o nó "acende" e a etapa entra (número endireitando, textos subindo).
 * 4. "Impact" e o botão chegam por último; depois um pulso Navy segue percorrendo a trilha (CSS,
 *    `.process-pulse` em globals.css, ligado por `data-ready` na lista).
 * Ganchos `data-pm="…"` no `Process`. O HTML do servidor está completo e visível (a barra Navy e o
 * pulso são extras decorativos). Sem JS, com movimento reduzido (sistema ou
 * `html[data-motion="reduced"]`) ou se a biblioteca falhar, nada se move. Se a seção já estiver na
 * tela quando o script chega (âncora, recarga), a entrada é pulada e só o pulso liga.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';

const isReduced = () =>
  window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';

export function ProcessMotion() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>('[data-motion-section="process"]');
    if (!section || isReduced()) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    // Só mexe no DOM depois da hidratação (mesma regra do `ScrollMotion` e do `TaglineMotion`).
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
        if (cancelled || isReduced()) return;
        gsap.registerPlugin(ScrollTrigger, SplitText);
        const one = (name: string) => section.querySelector<HTMLElement>(`[data-pm="${name}"]`);
        const all = (name: string) =>
          Array.from(section.querySelectorAll<HTMLElement>(`[data-pm="${name}"]`));

        const list = one('steps');
        const heading = one('heading');
        if (!list) return;
        const ready = () => {
          list.dataset.ready = '';
        };

        // já na tela: sem entrada (não pisca), só o pulso
        if (section.getBoundingClientRect().top < window.innerHeight * 0.8) {
          ready();
          return;
        }

        const horizontal = getComputedStyle(list).gridTemplateColumns.split(' ').length > 1;
        const steps = all('step');
        const progress = one('progress');

        ctx = gsap.context(() => {
          const tl = gsap.timeline({
            defaults: { ease: 'expo.out' },
            scrollTrigger: { trigger: section, start: 'top 80%', once: true },
            onComplete: ready,
          });

          // 1 · rótulo e título
          tl.from(one('label'), { x: -32, opacity: 0, duration: 1 }, 0);
          if (heading) {
            const split = SplitText.create(heading, { type: 'words', mask: 'words', aria: 'auto' });
            // entrelinha apertada (0,9): folga para a máscara não cortar a perna do "p" e o ponto
            (split.masks as HTMLElement[]).forEach((mask) => {
              mask.style.padding = '0.14em 0.04em 0.24em';
              mask.style.margin = '-0.14em -0.04em -0.24em';
            });
            tl.from(
              split.words,
              {
                yPercent: 115,
                rotate: 4,
                transformOrigin: 'left bottom',
                duration: 1.3,
                stagger: 0.09,
              },
              0.05,
            );
          }

          // 2 · filetes das colunas descem
          tl.from(
            all('guide'),
            {
              scaleY: 0,
              transformOrigin: 'top center',
              duration: 1.6,
              stagger: 0.1,
              ease: 'power3.inOut',
            },
            0.2,
          );

          // 3 · trilha, barra Navy e etapas nó a nó
          const start = 0.55;
          const gap = 0.32; // intervalo entre os nós
          const axis = horizontal ? 'scaleX' : 'scaleY';
          tl.from(
            one('track'),
            {
              [axis]: 0,
              transformOrigin: horizontal ? 'left center' : 'center top',
              duration: 1.2,
              ease: 'power3.inOut',
            },
            start - 0.25,
          );
          tl.from(all('end')[0] ?? [], { opacity: 0, y: 8, duration: 0.8 }, start - 0.2);
          if (progress) {
            tl.fromTo(
              progress,
              { [axis]: 0 },
              { [axis]: 1, duration: gap * (steps.length - 1) + 0.6, ease: 'power1.inOut' },
              start,
            );
          }
          steps.forEach((step, i) => {
            const at = start + i * gap;
            const node = step.querySelector('[data-pm="node"]');
            tl.from(node, { scale: 0, duration: 0.7, ease: 'back.out(3)' }, at)
              .from(
                step.querySelector('[data-pm="dot"]'),
                { scale: 0, duration: 0.5, ease: 'back.out(4)' },
                at + 0.12,
              )
              .from(
                step.querySelector('[data-pm="number"]'),
                {
                  yPercent: 60,
                  skewY: 8,
                  opacity: 0,
                  transformOrigin: 'left bottom',
                  duration: 1.1,
                },
                at + 0.05,
              )
              .from(
                step.querySelectorAll('[data-pm="text"]'),
                { y: 24, opacity: 0, duration: 0.9, stagger: 0.08 },
                at + 0.15,
              );
          });

          // 4 · "Impact" e botão
          const finish = start + gap * (steps.length - 1) + 0.4;
          tl.from(
            all('end')[1] ?? [],
            { opacity: 0, x: horizontal ? -12 : 0, y: horizontal ? 0 : -8, duration: 0.8 },
            finish,
          ).from(one('cta'), { x: -40, opacity: 0, duration: 1 }, finish);
        }, section);
      })
      .catch(() => {
        // sem a biblioteca: a seção fica parada, completa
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
