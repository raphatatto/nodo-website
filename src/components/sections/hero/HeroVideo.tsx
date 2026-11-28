'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * Vídeo do Hero sobre o pôster, em loop contínuo (o último quadro emenda no primeiro, e o pôster é
 * o primeiro quadro, então a troca não "pula"). Toca sozinho, mudo, e pausa quando o Hero sai da
 * tela. Não trava a rolagem.
 *
 * Fica de fora (só o pôster aparece) sem JS, com movimento reduzido — sistema ou
 * `html[data-motion="reduced"]` — e com economia de dados (`Save-Data`).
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

const getAllowed = () => {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return (
    !window.matchMedia(REDUCED).matches &&
    document.documentElement.dataset.motion !== 'reduced' &&
    !connection?.saveData
  );
};

export function HeroVideo({ src, focus }: { src: string; focus: string }) {
  const allowed = useSyncExternalStore(subscribe, getAllowed, () => false);
  return allowed ? <Video src={src} focus={focus} /> : null;
}

function Video({ src, focus }: { src: string; focus: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  // pausa fora da tela (CPU/bateria) e retoma ao voltar
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        // o navegador pode recusar (ex.: economia de energia): fica o pôster
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      tabIndex={-1}
      style={{ objectPosition: focus }}
      // aparece só com o 1º quadro pronto; até lá o pôster (idêntico) fica à vista
      onLoadedData={(event) => {
        event.currentTarget.dataset.ready = '';
      }}
      className="absolute inset-0 size-full object-cover opacity-0 data-ready:opacity-100"
    />
  );
}
