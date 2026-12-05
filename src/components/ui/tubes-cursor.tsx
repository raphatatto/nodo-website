'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { TubesCursorApp } from 'threejs-components/build/cursors/tubes1.min.js';
import { cn } from '@/lib/cn';

/**
 * Tubos metálicos que seguem o cursor (WebGL). Fundo visual: ocupa o pai (`absolute
 * inset-0` dentro de um contêiner `relative`), é decorativo e nunca recebe foco.
 *
 * Paleta: monocromática azul, a da direção WIDOO (valores artísticos pontuais, vindos do brief
 * do efeito; Navy `#17346E` = `--widoo-navy`). Sem cores aleatórias.
 *
 * Quando roda — tudo isto precisa valer, senão o componente não renderiza nada (a página fica
 * como estava, sem canvas e sem baixar a biblioteca):
 * - ponteiro preciso com hover (mouse/trackpad): sem cursor não há o que seguir;
 * - sem movimento reduzido (sistema ou `html[data-motion="reduced"]`);
 * - WebGL disponível.
 * A biblioteca (~800 KB, com o Three.js embutido) é um import dinâmico: só é baixada depois que
 * o contêiner tem tamanho válido e o navegador está ocioso. Ela já pausa fora da viewport e com
 * a aba oculta. O pixel ratio é limitado (a biblioteca fixa 2×).
 */

export const TUBES_PRESETS = {
  /** Preto metálico (Carbon `#101010` / Graphite `#202020`) com reflexos neutros. Usar com
   * `bloom={false}`: sem bloom o canvas fica transparente e o preto aparece sobre o fundo claro. */
  carbon: {
    tubes: ['#080808', '#101010', '#202020'],
    lights: ['#FFFFFF', '#E8E8E8', '#BDBDBD', '#8A8A8A'],
  },
  widoo: {
    tubes: ['#0B1835', '#17346E', '#294E96'],
    lights: ['#17346E', '#294E96', '#8198BF', '#DCE5F2'],
  },
  deep: {
    tubes: ['#080F20', '#10264F', '#17346E'],
    lights: ['#17346E', '#345A9C', '#607DA8', '#B8C9E0'],
  },
  steel: {
    tubes: ['#102044', '#17346E', '#365A96'],
    lights: ['#294E96', '#5375AB', '#8198BF', '#E8EDF5'],
  },
} as const;

export type TubesPreset = keyof typeof TUBES_PRESETS;

type TubesCursorProps = {
  className?: string;
  /** Combinação de cores predefinida (padrão: `widoo`). */
  preset?: TubesPreset;
  /** Intensidade inicial das luzes. */
  intensity?: number;
  /** Intensidade do brilho (bloom); a biblioteca usa 1,5 por padrão. `false` desliga o bloom e
   * deixa o fundo do canvas transparente (com bloom ele é preto e opaco). */
  bloom?: number | false;
};

const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';

let webgl: boolean | undefined;
function hasWebGL() {
  webgl ??= (() => {
    try {
      return document.createElement('canvas').getContext('webgl2') !== null;
    } catch {
      return false;
    }
  })();
  return webgl;
}

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(FINE_POINTER), window.matchMedia(REDUCED)];
  queries.forEach((query) => query.addEventListener('change', onChange));
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
  return () => {
    queries.forEach((query) => query.removeEventListener('change', onChange));
    observer.disconnect();
  };
}

const getAllowed = () =>
  window.matchMedia(FINE_POINTER).matches &&
  !window.matchMedia(REDUCED).matches &&
  document.documentElement.dataset.motion !== 'reduced' &&
  hasWebGL();

/**
 * Se o efeito pode rodar agora (ponteiro preciso, sem movimento reduzido, com WebGL). Reage a
 * mudanças da preferência. No servidor é sempre `false`: nada decorativo entra no HTML.
 */
export function useTubesEnabled() {
  return useSyncExternalStore(subscribe, getAllowed, () => false);
}

export function TubesCursor(props: TubesCursorProps) {
  const allowed = useTubesEnabled();
  return allowed ? <TubesCanvas {...props} /> : null;
}

function TubesCanvas({
  className,
  preset = 'widoo',
  intensity = 260,
  bloom = 0.9,
}: TubesCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = groupRef.current;
    if (!canvas || !host) return;

    // `cancelled` cobre o Strict Mode (monta, desmonta, monta) e o import assíncrono: quem
    // resolve depois de um cleanup descarta a instância em vez de deixá-la órfã.
    let cancelled = false;
    let app: TubesCursorApp | null = null;
    let idle: number | undefined;
    let timer: number | undefined;
    let frame = 0;

    const colors = TUBES_PRESETS[preset];

    const start = async () => {
      try {
        const { default: create } = await import('threejs-components/build/cursors/tubes1.min.js');
        if (cancelled) return;
        const instance = create(canvas, {
          bloom: bloom === false ? false : { threshold: 0, strength: bloom, radius: 0.5 },
          tubes: {
            // mais grossos que o padrão da biblioteca (0,005–0,05): presença de escultura, não de fio
            minRadius: 0.012,
            maxRadius: 0.075,
            colors: [...colors.tubes],
            material: { metalness: 1, roughness: 0.22 },
            lights: { intensity, colors: [...colors.lights] },
          },
        });
        if (cancelled) {
          instance.dispose();
          return;
        }
        app = instance;
        // a biblioteca fixa o pixel ratio em 2×: em telas comuns são 4× os pixels
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        instance.three.minPixelRatio = ratio;
        instance.three.maxPixelRatio = ratio;
        instance.three.resize();
        // aparece (fade) só depois do primeiro quadro desenhado
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            host.dataset.ready = '';
          });
        });
      } catch {
        // sem renderizador utilizável: o canvas fica transparente e a página segue normal
      }
    };

    // só inicializa com o contêiner medido (evita o canvas 0×0) e com o navegador ocioso
    // Safari não tem requestIdleCallback
    const idleApi = window as Partial<Pick<Window, 'requestIdleCallback' | 'cancelIdleCallback'>>;
    const whenIdle = () => {
      if (idleApi.requestIdleCallback) {
        idle = idleApi.requestIdleCallback(() => void start(), { timeout: 2500 });
      } else {
        timer = window.setTimeout(() => void start(), 400);
      }
    };
    const observer = new ResizeObserver(() => {
      if (host.clientWidth > 0 && host.clientHeight > 0) {
        observer.disconnect();
        whenIdle();
      }
    });
    observer.observe(host);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (idle !== undefined) idleApi.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      delete host.dataset.ready;
      app?.dispose();
      app = null;
    };
  }, [preset, intensity, bloom]);

  return (
    <div
      ref={groupRef}
      aria-hidden="true"
      className={cn(
        'absolute inset-0 isolate opacity-0 transition-opacity duration-scene ease-out data-ready:opacity-100',
        className,
      )}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
