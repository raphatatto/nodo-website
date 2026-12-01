'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';

/**
 * Vídeo de fundo em loop (decorativo), com o pôster por baixo.
 * - Só baixa quando a seção chega perto da tela e só toca enquanto está visível.
 * - Movimento reduzido / Save-Data / sem JS: fica o pôster (1º quadro do vídeo).
 * - Aparece só com o 1º quadro pronto, então não há troca brusca com o pôster.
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
};

export function LoopVideo({ src, poster, className }: Props) {
  const still = useSyncExternalStore(subscribe, getStill, () => true);

  return (
    <div aria-hidden="true" className={cn('absolute inset-0', className)}>
      <Image src={poster} alt="" fill sizes="100vw" className="object-cover" />
      {!still && <Player src={src} />}
    </div>
  );
}

function Player({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let loaded = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        // perto da tela: baixa; na tela: toca; fora: pausa
        if (entry.isIntersecting && !loaded) {
          loaded = true;
          video.preload = 'auto';
          video.load();
        }
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: '200px 0px', threshold: 0 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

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
