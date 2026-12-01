'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { whenBuffered } from './buffered';

/**
 * Vídeo do Hero tocando sozinho ao carregar a página (pedido da usuária, 2026-11-30: "já inicia
 * o vídeo ao carregar o site, sem precisar dar scroll"; antes era controlado pela rolagem).
 *
 * Toca uma vez (esfera explodindo → clarão → túnel → fitas → busto do Metal Human) e, no último
 * quadro, entrega para o Metal Human interativo. O Hero tem uma tela de altura e a página rola
 * normalmente durante e depois do vídeo.
 *
 * Publica no Hero, para o resto da cena (`progress.ts`, `HeroFigure`,
 * `MetalHumanVideo`):
 * - `--hero-progress`: 0 → VIDEO_END acompanha o vídeo; ao terminar, VIDEO_END → 1 em OUTRO ms
 *   (véu Carbon, o Metal Human assume);
 * - `data-hero-stage`: LOADING ao montar (o Metal Human já começa a baixar), PRELOAD quando o vídeo começa e ACTIVE
 *   no fim (a cabeça passa a seguir o cursor).
 *
 * Loader (2026-12-01): baixa o vídeo inteiro antes de tocar — publica `data-hero-video-ready`
 * e só dá play quando o `HeroLoader` marca `data-hero-loaded`.
 *
 * Fica de fora — pôster (1º quadro) e texto, sem Metal Human — sem JS, com movimento reduzido
 * (sistema ou `html[data-motion="reduced"]`), com economia de dados ou se o navegador bloquear
 * o autoplay.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';
/** Valor de `--hero-progress` no último quadro (as rampas do Metal Human começam aqui). */
const VIDEO_END = 0.8;
/** Duração da entrada do Metal Human depois do vídeo (ms). */
const OUTRO = 2000;
/** Estágios lidos pelo `MetalHumanVideo`: baixando (loader) · vídeo tocando · figura na tela. */
const LOADING = 1;
const PRELOAD = 2;
const ACTIVE = 5;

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

export function HeroPlayer({ src, focus }: { src: string; focus: string }) {
  const allowed = useSyncExternalStore(subscribe, getAllowed, () => false);
  return allowed ? <Player src={src} focus={focus} /> : null;
}

function Player({ src, focus }: { src: string; focus: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const hero = video?.closest<HTMLElement>('[data-motion-section="hero"]');
    if (!video || !hero) return;

    let frame = 0;
    const setProgress = (p: number) => hero.style.setProperty('--hero-progress', p.toFixed(4));

    // durante o vídeo: progresso = posição do vídeo
    const follow = () => {
      if (video.duration) setProgress((video.currentTime / video.duration) * VIDEO_END);
      if (!video.paused && !video.ended) frame = requestAnimationFrame(follow);
    };
    const onPlaying = () => {
      if (Number(hero.dataset.heroStage ?? 0) < PRELOAD) hero.dataset.heroStage = String(PRELOAD);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    };

    // depois do vídeo: o Metal Human assume
    const onEnded = () => {
      cancelAnimationFrame(frame);
      hero.dataset.heroStage = String(ACTIVE);
      const start = performance.now();
      const outro = (now: number) => {
        const t = Math.min((now - start) / OUTRO, 1);
        setProgress(VIDEO_END + (1 - VIDEO_END) * t);
        if (t < 1) frame = requestAnimationFrame(outro);
      };
      frame = requestAnimationFrame(outro);
    };

    video.addEventListener('playing', onPlaying);
    video.addEventListener('ended', onEnded);
    hero.dataset.heroStage = String(LOADING);
    const stopBuffering = whenBuffered(video, () => {
      hero.dataset.heroVideoReady = '';
    });

    // toca quando o loader sai (vídeos baixados, ou o tempo máximo dele estourou)
    let started = false;
    const start = () => {
      if (started || hero.dataset.heroLoaded === undefined) return;
      started = true;
      video.play().catch(() => {
        // autoplay bloqueado: fica o pôster, com o texto
      });
    };
    const loaded = new MutationObserver(start);
    loaded.observe(hero, { attributes: true, attributeFilter: ['data-hero-loaded'] });
    start();

    return () => {
      cancelAnimationFrame(frame);
      stopBuffering();
      loaded.disconnect();
      delete hero.dataset.heroVideoReady;
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('ended', onEnded);
      delete hero.dataset.heroStage;
      hero.style.removeProperty('--hero-progress');
    };
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      // vem do Vercel Blob e vira textura WebGL (VideoDistortion): precisa de CORS
      crossOrigin="anonymous"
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
