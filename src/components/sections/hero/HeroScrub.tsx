'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * Vídeo do Hero controlado pela rolagem (a esfera que explode).
 *
 * O Hero fica preso na tela (`sticky`) enquanto a seção, mais alta, é rolada: a página não
 * "desce" — a rolagem só avança o vídeo e troca os textos, como uma camada à parte. É rolagem
 * nativa (sem travar roda, toque ou teclado): ir para cima volta o vídeo.
 *
 * Linha do tempo (progresso `p` da seção, 0 → 1):
 * - 0 → VIDEO_END: o vídeo vai do 1º ao último quadro (esfera fechada → explosão → clarão);
 * - estágios de texto (`data-hero-stage` no Hero): ver STAGES;
 * - o vídeo (`metal-bola`) termina no busto do Metal Human; nesse quadro o vídeo interativo
 *   (`HeroFigure`, estágio 5: a cabeça segue o cursor) assume por cima, no mesmo lugar e pose,
 *   e as áreas de atuação aparecem como pensamentos (`HeroThoughts`). No fim da seção o Hero
 *   se solta e a página desce.
 * Durante o vídeo, o conteúdo acompanha cada trecho (`HeroCopy` + `HeroChapters`).
 * Seção de 500svh (400svh de rolagem; o vídeo ocupa 320svh).
 *
 * Fica de fora — Hero com uma tela de altura, pôster (esfera fechada) e o texto inicial — sem JS,
 * com movimento reduzido (sistema ou `html[data-motion="reduced"]`) e com economia de dados.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';
/** Fração da rolagem em que o vídeo chega ao fim (320 dos 400svh de rolagem). */
const VIDEO_END = 0.8;
/**
 * Início de cada estágio, casado com o vídeo: 0 headline + CTAs (esfera fechada) · 1 conceito
 * (começo da explosão) · 2 projetos (explosão, `HeroChapters`) · 3 túnel e 4 formação do busto
 * (só o vídeo desde 2026-11-30: manifesto e processo foram para /studio) · 5 Metal Human
 * interativo + pensamentos. Os limites ficam: o estágio 5 liga o Metal Human.
 */
const STAGES = [0, 0.17, 0.3, 0.44, 0.57, 0.8];
/** Suavização do vídeo atrás da rolagem (fração por quadro). */
const EASE = 0.18;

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

export function HeroScrub({ src, focus }: { src: string; focus: string }) {
  const allowed = useSyncExternalStore(subscribe, getAllowed, () => false);
  return allowed ? <Scrub src={src} focus={focus} /> : null;
}

function Scrub({ src, focus }: { src: string; focus: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const hero = video?.closest<HTMLElement>('[data-motion-section="hero"]');
    if (!video || !hero) return;

    let cancelled = false;
    let blobUrl: string | undefined;
    let frame = 0;
    let shown = 0; // tempo exibido (suavizado)

    // vídeo inteiro na memória: buscar quadros fica instantâneo (sem requisições por trecho)
    fetch(src)
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error())))
      .then((blob) => {
        if (cancelled) return;
        blobUrl = URL.createObjectURL(blob);
        video.src = blobUrl;
      })
      .catch(() => {
        if (!cancelled) video.src = src;
      });

    // a seção ganha a altura da rolagem só agora (sem JS ela tem uma tela)
    hero.dataset.heroScrub = '';

    const progress = () => {
      const box = hero.getBoundingClientRect();
      const distance = box.height - window.innerHeight;
      return distance > 0 ? Math.min(Math.max(-box.top / distance, 0), 1) : 0;
    };

    const tick = () => {
      frame = 0;
      const p = progress();
      hero.style.setProperty('--hero-progress', p.toFixed(4));
      let stage = 0;
      STAGES.forEach((start, i) => {
        if (p >= start) stage = i;
      });
      hero.dataset.heroStage = String(stage);

      if (video.readyState >= 1 && video.duration) {
        const target = Math.min(p / VIDEO_END, 1) * video.duration;
        shown += (target - shown) * EASE;
        if (Math.abs(target - shown) < 0.01) shown = target;
        // só busca quando muda ao menos meio quadro (24 fps)
        if (Math.abs(video.currentTime - shown) > 1 / 48) video.currentTime = shown;
        if (shown !== target) frame = requestAnimationFrame(tick);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    video.addEventListener('loadedmetadata', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      video.removeEventListener('loadedmetadata', schedule);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      delete hero.dataset.heroScrub;
      delete hero.dataset.heroStage;
      hero.style.removeProperty('--hero-progress');
      video.removeAttribute('src');
      video.load();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      muted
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
