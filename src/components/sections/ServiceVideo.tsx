'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { ensureMuted, playOnGesture } from '@/lib/video-autoplay';

/**
 * Vídeo de um serviço no palco de "O que construímos" (pedido da usuária, 2026-11-30: a flor
 * nascendo em Web & Experience). Toca do início sempre que o item do serviço é aberto (clique no
 * <details>) e quando a seção entra na tela com ele aberto (o 1º item já vem aberto); pausa ao
 * fechar. Não repete: termina na flor aberta — e aí ela ganha vida própria (2026-12-01, pedido da
 * usuária): balança de leve como numa brisa, com a base dos caules como eixo, e respira (regras
 * `.service-idle` em globals.css, só CSS; `data-ended` liga, recomeçar o vídeo desliga).
 * - Baixa (4 MB) na abertura da Home (enquanto o loader está na tela) ou uma tela antes do palco;
 *   o vídeo escondido (palco do desktop no celular e vice-versa, `display: none`) nunca baixa.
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

    ensureMuted(video);
    const idle = video.closest<HTMLElement>('.service-idle');
    let visible = false;
    let fetched = false;
    const fetchVideo = () => {
      if (fetched) return;
      fetched = true;
      video.preload = 'auto';
      video.load();
    };
    const start = () => {
      delete idle?.dataset.ended;
      fetchVideo();
      video.currentTime = 0;
      video.play().catch(() => {});
    };

    /*
     * Baixa antes de chegar (desempenho, 2026-12-06): antes só começava com a flor já na tela —
     * rede, decodificação e o início da reprodução caíam todos no meio da rolagem. Na Home, com o
     * loader do topo, baixa logo na abertura (o loader conta este vídeo na porcentagem); fora
     * dela, uma tela antes. O vídeo escondido (`display: none`, palco do outro tamanho de tela) nunca baixa.
     */
    const shown = () => video.getClientRects().length > 0;
    if (shown() && document.querySelector('[data-hero-loader]')) fetchVideo();
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && shown()) fetchVideo();
      },
      { rootMargin: '100% 0px' },
    );
    near.observe(video);

    // `toggle` não sobe na árvore: escuta na captura, na seção
    const onToggle = (event: Event) => {
      if (event.target !== details) return;
      if (details.open && visible) start();
      else if (!details.open) video.pause();
    };
    section.addEventListener('toggle', onToggle, true);
    // play() recusado (iPhone em economia de energia): um toque na página libera
    const stopGesture = playOnGesture(video, () => {
      if (visible && details.open && video.paused && idle?.dataset.ended === undefined) start();
    });

    // fim do vídeo: a flor aberta passa a se mexer sozinha (CSS)
    const onEnded = () => {
      if (idle) idle.dataset.ended = '';
    };
    video.addEventListener('ended', onEnded);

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
      stopGesture();
      video.removeEventListener('ended', onEnded);
      io.disconnect();
      near.disconnect();
    };
  }, [service]);

  return (
    // dois níveis: o de fora balança, o de dentro respira (ritmos diferentes, menos mecânico)
    <div className="service-idle absolute inset-0">
      <div className="service-idle-breath absolute inset-0">
        <video
          ref={ref}
          src={src}
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    </div>
  );
}
