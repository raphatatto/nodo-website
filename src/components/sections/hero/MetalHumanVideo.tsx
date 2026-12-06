'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ensureMuted, playOnGesture } from '@/lib/video-autoplay';
import { whenBuffered } from './buffered';

/**
 * Vídeo do Metal Human. O vídeo é um loop em que a cabeça vira: olhando para a
 * direita (0 s) → de frente (~2,5 s) → para a esquerda (~5 s) → de frente → direita (10 s). O
 * trecho 0 → LOOK vira um "controle": a posição horizontal do ponteiro escolhe o quadro, então a
 * cabeça acompanha o mouse (cursor à direita → olha para a direita; à esquerda → esquerda).
 *
 * Independente do Hero desde 2026-12-01 (pedido da usuária: o robô saiu do Hero e foi para a faixa
 * "Creativity meets engineering.", sem o vídeo de transição): dentro de um `[data-metal-human]`,
 * baixa o vídeo (3,9 MB) quando a seção chega perto da tela e só responde ao mouse (ou roda
 * sozinho, no toque) enquanto ela está na tela.
 * Mouse/trackpad: vídeo parado, quadro guiado pelo ponteiro, com suavização. Toque: loop.
 * Vida própria (pedido da usuária, 2026-11-30): com o mouse parado (ou antes do 1º movimento) a
 * cabeça olha em volta sozinha, devagar; e o busto "respira" (sobe e desce de leve, ancorado na
 * base), entrando aos poucos. A respiração vai no `[data-metal-figure]` (pôster + vídeo juntos).
 * Movimento reduzido / sem JS: não renderiza (fica o pôster).
 */

const REDUCED = '(prefers-reduced-motion: reduce)';
const FINE_POINTER = '(hover: hover) and (pointer: fine)';
/** Fim do trecho direita → esquerda (s). */
const LOOK = 5;
/** Suavização da cabeça atrás do ponteiro (fração por quadro). */
const EASE = 0.12;
/** Suavização mais lenta quando a cabeça olha em volta sozinha. */
const IDLE_EASE = 0.035;
/** Sem mover o mouse por este tempo (ms), a cabeça volta a olhar em volta sozinha. */
const IDLE_AFTER = 2200;
/** Olhar em volta: período (s) e alcance (fração do trecho 0 → LOOK, a partir do centro). */
const IDLE_PERIOD = 9;
const IDLE_RANGE = 0.36;
/** Respiração: período (s), subida (% da altura), escala e tempo para entrar (s). */
const BREATH_PERIOD = 4.8;
const BREATH_RISE = 0.6;
const BREATH_SCALE = 0.008;
const BREATH_IN = 1.6;
/** Intervalo mínimo entre seeks do vídeo (ms): ~30 por segundo. */
const SEEK_EVERY_MS = 33;

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(REDUCED), window.matchMedia(FINE_POINTER)];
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

type Mode = 'off' | 'pointer' | 'loop';

const getMode = (): Mode => {
  // Save-Data não desliga (2026-12-02, pedido da usuária)
  if (window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced') {
    return 'off';
  }
  return window.matchMedia(FINE_POINTER).matches ? 'pointer' : 'loop';
};

export function MetalHumanVideo({ src }: { src: string }) {
  const mode = useSyncExternalStore(subscribe, getMode, (): Mode => 'off');
  return mode === 'off' ? null : <Video key={mode} src={src} mode={mode} />;
}

function Video({ src, mode }: { src: string; mode: Exclude<Mode, 'off'> }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const root = video?.closest<HTMLElement>('[data-metal-human]');
    if (!video || !root) return;

    const figure = video.closest<HTMLElement>('[data-metal-figure]');
    ensureMuted(video);

    let frame = 0;
    let active = false;
    let onScreen = false;
    let target = 0; // começa olhando à direita (1º quadro, o mesmo do pôster)
    let shown = target;
    let lastMove = -Infinity; // nunca mexeu: começa olhando em volta sozinho
    let since = 0; // quando a figura ligou (respiração entra a partir daqui)
    let idleSince = 0; // quando a cabeça começou a olhar em volta (fase começa à direita)
    let lastSeek = 0;

    const tick = (now: number) => {
      frame = 0;
      if (!active) return;
      const t = (now - since) / 1000;

      // respiração (no wrapper: pôster e vídeo juntos), entra aos poucos
      if (figure) {
        const amount = Math.min(t / BREATH_IN, 1);
        const wave = (1 - Math.cos((t / BREATH_PERIOD) * Math.PI * 2)) / 2; // 0 → 1 → 0
        const lift = -BREATH_RISE * wave * amount;
        const scale = 1 + BREATH_SCALE * wave * amount;
        figure.style.transform = `translateY(${lift.toFixed(3)}%) scale(${scale.toFixed(4)})`;
      }

      if (mode === 'pointer' && video.readyState >= 1) {
        const idle = now - lastMove > IDLE_AFTER;
        if (idle) {
          if (!idleSince) idleSince = now;
          const phase = ((now - idleSince) / 1000 / IDLE_PERIOD) * Math.PI * 2;
          // começa à direita (0) e varre até perto da esquerda, sem chegar aos extremos
          target = LOOK * (0.5 - IDLE_RANGE * Math.cos(phase));
        } else {
          idleSince = 0;
        }
        shown += (target - shown) * (idle ? IDLE_EASE : EASE);
        if (Math.abs(target - shown) < 0.005) shown = target;
        // Desempenho (2026-12-05): um seek por vez e no máx. ~30 por segundo. Antes pedia um seek
        // novo a cada quadro, mesmo com o anterior ainda decodificando, e o site travava.
        if (
          !video.seeking &&
          now - lastSeek > SEEK_EVERY_MS &&
          Math.abs(video.currentTime - shown) > 1 / 48
        ) {
          lastSeek = now;
          video.currentTime = shown;
        }
        // para onde a cabeça olha (0 = direita, 1 = esquerda): a frase desse lado cresce de leve
        // (`.metal-look-*` em globals.css, 2026-12-01, pedido da usuária)
        root.style.setProperty('--look', (shown / LOOK).toFixed(3));
      }

      frame = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!frame && active) frame = requestAnimationFrame(tick);
    };

    // na tela → ligar a figura
    const sync = () => {
      const wasActive = active;
      active = onScreen;
      if (active && !wasActive) {
        if (!since) since = performance.now();
        schedule();
      }
      if (mode === 'loop') {
        if (active) video.play().catch(() => {});
        else video.pause();
      }
    };
    /*
     * Baixa logo ao abrir a página (2026-12-01, pedido da usuária): o `HeroLoader` do topo espera
     * este vídeo também, para o Metal Human já estar pronto quando a seção dele chegar. Avisa por
     * `data-metal-human-ready` no <html> (a seção fica em outro ramo da página).
     */
    video.src = src;
    video.load();
    const html = document.documentElement;
    const stopBuffering = whenBuffered(video, () => {
      html.dataset.metalHumanReady = '';
    });
    // fora da tela: pausa
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      sync();
    });
    visibility.observe(root);

    const onMove = (event: PointerEvent) => {
      if (!active || event.pointerType === 'touch') return;
      const x = Math.min(Math.max(event.clientX / window.innerWidth, 0), 1);
      target = (1 - x) * LOOK;
      lastMove = performance.now();
      schedule();
    };

    // toque (loop): play() recusado no iPhone em economia de energia — um toque na página libera
    const stopGesture =
      mode === 'loop'
        ? playOnGesture(video, () => {
            if (active) video.play().catch(() => {});
          })
        : () => {};

    if (mode === 'pointer') {
      window.addEventListener('pointermove', onMove, { passive: true });
      video.addEventListener('loadedmetadata', schedule);
    }

    return () => {
      stopBuffering();
      stopGesture();
      delete html.dataset.metalHumanReady;
      visibility.disconnect();
      cancelAnimationFrame(frame);
      if (figure) figure.style.transform = '';
      root.style.removeProperty('--look');
      window.removeEventListener('pointermove', onMove);
      video.removeEventListener('loadedmetadata', schedule);
      video.removeAttribute('src');
      video.load();
    };
  }, [src, mode]);

  return (
    <video
      ref={ref}
      // vem do Vercel Blob e vira textura WebGL (VideoDistortion): precisa de CORS
      crossOrigin="anonymous"
      muted
      playsInline
      loop={mode === 'loop'}
      preload="auto"
      disablePictureInPicture
      tabIndex={-1}
      // aparece só com o 1º quadro pronto; até lá o pôster fica à vista
      onLoadedData={(event) => {
        event.currentTarget.dataset.ready = '';
      }}
      className="absolute inset-0 size-full object-fill opacity-0 data-ready:opacity-100"
    />
  );
}
