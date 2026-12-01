'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';

/**
 * Vídeo de um serviço no palco de "O que construímos" (pedido da usuária, 2026-11-30: a flor
 * nascendo em Web & Experience). Toca do início sempre que o item do serviço é aberto (clique no
 * <details>) e quando a seção entra na tela com ele aberto (o 1º item já vem aberto); pausa ao
 * fechar. Não repete: termina na flor aberta.
 * - Só baixa (4 MB) quando o palco chega perto da tela; o vídeo escondido (palco do desktop no
 *   celular e vice-versa, `display: none`) nunca baixa.
 * - Movimento reduzido / sem JS: a imagem estática das flores abertas.
 * - A seção tem fundo preto puro, igual ao do vídeo; `mix-blend-lighten` reforça a fusão.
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

const getReduced = () =>
  window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';

type Props = {
  /** `data-service` do <details> que dispara o vídeo. */
  service: string;
  src: string;
  /** Quadro estático (movimento reduzido / sem JS). */
  still: string;
  className?: string;
};

export function ServiceVideo({ service, src, still, className }: Props) {
  const reduced = useSyncExternalStore(subscribe, getReduced, () => true);

  return (
    <div className={cn('relative aspect-square w-full mix-blend-lighten', className)}>
      {reduced ? (
        <Image
          src={still}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover"
        />
      ) : (
        <Player service={service} src={src} />
      )}
    </div>
  );
}

function Player({ service, src }: { service: string; src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const section = video?.closest('section');
    if (!video || !section) return;
    const details = section.querySelector<HTMLDetailsElement>(`details[data-service="${service}"]`);
    if (!details) return;

    let visible = false;
    const start = () => {
      video.preload = 'auto';
      video.currentTime = 0;
      video.play().catch(() => {});
    };

    // `toggle` não sobe na árvore: escuta na captura, na seção
    const onToggle = (event: Event) => {
      if (event.target !== details) return;
      if (details.open && visible) start();
      else if (!details.open) video.pause();
    };
    section.addEventListener('toggle', onToggle, true);

    const io = new IntersectionObserver(
      ([entry]) => {
        const was = visible;
        visible = entry?.isIntersecting ?? false;
        if (visible && !was && details.open) start();
        if (!visible) video.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(video);

    return () => {
      section.removeEventListener('toggle', onToggle, true);
      io.disconnect();
    };
  }, [service]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      playsInline
      preload="none"
      disablePictureInPicture
      className="absolute inset-0 size-full object-cover"
    />
  );
}
