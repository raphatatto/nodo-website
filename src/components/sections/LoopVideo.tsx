'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { whenBuffered } from './hero/buffered';

/**
 * Vídeo de fundo em loop (decorativo), com o pôster por baixo.
 * - Só baixa quando a seção chega perto da tela e só toca enquanto está visível.
 * - Movimento reduzido / Save-Data / sem JS: fica o pôster (1º quadro do vídeo).
 * - Aparece só com o 1º quadro pronto, então não há troca brusca com o pôster.
 * - No Hero (2026-12-01): `priority` (o pôster é o LCP) e `announce` — publica
 *   `data-hero-video-ready` no Hero quando o vídeo terminou de baixar (o `HeroLoader` espera).
 */

const REDUCED = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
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

const getStill = () => {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return (
    window.matchMedia(REDUCED).matches ||
    document.documentElement.dataset.motion === 'reduced' ||
    Boolean(connection?.saveData)
  );
};

type Props = {
  src: string;
  poster: string;
  className?: string;
  /** Pôster como LCP (Hero). */
  priority?: boolean;
  /** Avisa o Hero quando o vídeo terminou de baixar (`data-hero-video-ready`). */
  announce?: boolean;
  /** Onde a 1ª volta começa (s); as voltas seguintes rodam o vídeo inteiro. O pôster deve ser esse quadro. */
  start?: number;
};

export function LoopVideo({ src, poster, className, priority, announce, start }: Props) {
  const still = useSyncExternalStore(subscribe, getStill, () => true);

  return (
    <div aria-hidden="true" className={cn('absolute inset-0', className)}>
      <Image src={poster} alt="" fill sizes="100vw" priority={priority} className="object-cover" />
      {!still && <Player src={src} announce={announce} start={start} />}
    </div>
  );
}

function Player({ src, announce, start }: { src: string; announce?: boolean; start?: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let loaded = false;
    let visible = false;
    const hero = announce ? video.closest<HTMLElement>('section') : null;
    // no Hero, só toca depois que o loader sai (a 1ª volta não roda escondida atrás dele)
    const released = () =>
      !hero || hero.dataset.heroLoaded !== undefined || !hero.querySelector('[data-hero-loader]');
    // também serve de nova tentativa: um play() recusado não fica parado para sempre
    const tryPlay = () => {
      if (visible && released() && video.paused) video.play().catch(() => {});
    };
    const gate = hero ? new MutationObserver(tryPlay) : null;
    gate?.observe(hero!, { attributes: true, attributeFilter: ['data-hero-loaded'] });
    video.addEventListener('canplay', tryPlay);
    const stopBuffering = hero
      ? whenBuffered(video, () => {
          hero.dataset.heroVideoReady = '';
        })
      : () => {};

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        visible = entry.isIntersecting;
        // perto da tela: baixa; na tela: toca; fora: pausa
        if (entry.isIntersecting && !loaded) {
          loaded = true;
          video.preload = 'auto';
          video.load();
        }
        if (entry.isIntersecting) tryPlay();
        else video.pause();
      },
      { rootMargin: '200px 0px', threshold: 0 },
    );
    io.observe(video);
    // 1ª volta a partir de `start` (antes do 1º quadro aparecer, então não pisca o início)
    const seek = () => {
      if (start && video.currentTime < start) video.currentTime = start;
    };
    video.addEventListener('loadedmetadata', seek, { once: true });
    return () => {
      video.removeEventListener('loadedmetadata', seek);
      video.removeEventListener('canplay', tryPlay);
      gate?.disconnect();
      io.disconnect();
      stopBuffering();
      if (hero) delete hero.dataset.heroVideoReady;
    };
  }, [announce, start]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      tabIndex={-1}
      onLoadedData={(event) => {
        event.currentTarget.dataset.ready = '';
      }}
      className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-reveal data-ready:opacity-100"
    />
  );
}
