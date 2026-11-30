'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * Vídeo do Metal Human (dentro do Hero). O vídeo é um loop em que a cabeça vira: olhando para a
 * direita (0 s) → de frente (~2,5 s) → para a esquerda (~5 s) → de frente → direita (10 s). O
 * trecho 0 → LOOK vira um "controle": a posição horizontal do ponteiro escolhe o quadro, então a
 * cabeça acompanha o mouse (cursor à direita → olha para a direita; à esquerda → esquerda).
 *
 * Ligado ao Hero pelo estágio (`data-hero-stage`, do `HeroScrub`):
 * - baixa o vídeo (3,9 MB) a partir do estágio PRELOAD, durante a explosão;
 * - só responde ao mouse (ou roda sozinho, no toque) no estágio ACTIVE, com a figura na tela.
 * Mouse/trackpad: vídeo parado, quadro guiado pelo ponteiro, com suavização. Toque: loop.
 * Movimento reduzido / Save-Data / sem JS: não renderiza (o Hero nem chega a essa parte).
 * Publica `--look` no Hero (−1 olhando à esquerda → +1 à direita, suavizado) para os
 * pensamentos (`HeroThoughts`) acompanharem o olhar.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';
const FINE_POINTER = '(hover: hover) and (pointer: fine)';
/** Fim do trecho direita → esquerda (s). */
const LOOK = 5;
/** Suavização da cabeça atrás do ponteiro (fração por quadro). */
const EASE = 0.12;
/** Estágios do Hero: começa a baixar o vídeo · figura na tela. */
const PRELOAD = 2;
const ACTIVE = 5;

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
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (
    window.matchMedia(REDUCED).matches ||
    document.documentElement.dataset.motion === 'reduced' ||
    connection?.saveData
  ) {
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
    const hero = video?.closest<HTMLElement>('[data-motion-section="hero"]');
    if (!video || !hero) return;

    let frame = 0;
    let loaded = false;
    let active = false;
    let onScreen = true;
    let target = 0; // começa olhando à direita: o mesmo quadro em que o vídeo do Hero termina
    let shown = target;

    const tick = () => {
      frame = 0;
      if (video.readyState < 1) return;
      shown += (target - shown) * EASE;
      if (Math.abs(target - shown) < 0.005) shown = target;
      if (Math.abs(video.currentTime - shown) > 1 / 48) video.currentTime = shown;
      hero.style.setProperty('--look', ((1 - shown / LOOK) * 2 - 1).toFixed(3));
      if (shown !== target) frame = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // estágio do Hero → baixar o vídeo / ligar a figura
    const sync = () => {
      const stage = Number(hero.dataset.heroStage ?? 0);
      if (!loaded && stage >= PRELOAD) {
        loaded = true;
        video.src = src;
        video.load();
      }
      active = stage >= ACTIVE && onScreen;
      if (mode === 'loop') {
        if (active) video.play().catch(() => {});
        else video.pause();
      }
    };
    const stages = new MutationObserver(sync);
    stages.observe(hero, { attributes: true, attributeFilter: ['data-hero-stage'] });
    // o Hero saiu da tela (rolou para baixo): pausa
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      sync();
    });
    visibility.observe(hero);
    sync();

    const onMove = (event: PointerEvent) => {
      if (!active || event.pointerType === 'touch') return;
      const x = Math.min(Math.max(event.clientX / window.innerWidth, 0), 1);
      target = (1 - x) * LOOK;
      schedule();
    };

    if (mode === 'pointer') {
      window.addEventListener('pointermove', onMove, { passive: true });
      video.addEventListener('loadedmetadata', schedule);
    }

    return () => {
      stages.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      video.removeEventListener('loadedmetadata', schedule);
      hero.style.removeProperty('--look');
      video.removeAttribute('src');
      video.load();
    };
  }, [src, mode]);

  return (
    <video
      ref={ref}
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
