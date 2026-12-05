'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';

/**
 * Rosto e mão de Intelligence no palco de "O que construímos" (pedido da usuária, 2026-12-01).
 * O vídeo (Higgsfield) parte da pose da imagem e vira a cabeça levemente para a câmera, com a mão
 * acompanhando. Só os 3,1 s da virada ficam no arquivo; o componente vai e volta nesse trecho
 * sozinho, devagar (uma senoide escolhe o quadro), sem acompanhar o cursor (pedido da usuária,
 * 2026-12-01: antes seguia o mouse, como o `MetalHumanVideo` do Hero).
 * - O arquivo foi recodificado com todos os quadros como keyframe (`-g 1`): o seek é instantâneo,
 *   sem o tranco de decodificar desde o keyframe anterior. Não reencodar com GOP longo.
 * - O vídeo gerado tem o movimento irregular (ritmo de 4 em 4 quadros), o que parecia travado. Dois
 *   <video> empilhados mostram os dois quadros vizinhos do instante atual e o de cima entra com
 *   opacidade igual à fração entre eles: mistura quadros em 60 Hz em vez de saltar de quadro em
 *   quadro. Quando o quadro avança, os dois trocam de papel (só um seek por mudança de quadro).
 * - Só liga com o item "Intelligence" aberto e o palco na tela; só baixa o vídeo (3,4 MB) nessa hora.
 * - Movimento reduzido / sem JS: a imagem estática.
 * - A figura é escalada (`SCALE`): na arte ela ocupa só uma parte do quadro, o resto é vazio.
 * - A arte original é preta sobre cinza-claro; o filtro inverte e achata o fundo para preto, o mesmo
 *   da seção, e `mix-blend-lighten` termina a fusão. A máscara radial some com as bordas do quadro.
 */

const REDUCED = '(prefers-reduced-motion: reduce)';
/** Folga (s) no fim do vídeo, para o seek não cair no último quadro (que pode não existir). */
const END_GAP = 0.05;
/** Escala da figura dentro do palco (ela sangra para fora; a máscara some com as bordas). */
const SCALE = 'scale-[1.4]';
/** Quadros por segundo do arquivo (24). */
const FPS = 24;
/** Vaivém: período (s) de ida e volta e alcance (fração da duração do vídeo). */
const PERIOD = 9;
const RANGE = 0.8;

/**
 * Fundo claro da arte (cinza 175–203 de 255, com vinheta) → quase preto; linhas e pontos pretos →
 * claros. Mais contraste apagaria as linhas finas da rede, que são o que identifica a arte.
 */
const FILTER = '[filter:invert(1)_brightness(0.62)_contrast(1.6)]';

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
  /** `data-service` do <details> que liga o vídeo. */
  service: string;
  src: string;
  /** Quadro estático (movimento reduzido / sem JS / antes do vídeo carregar). */
  still: string;
  className?: string;
};

export function IntelligenceVideo({ service, src, still, className }: Props) {
  const reduced = useSyncExternalStore(subscribe, getReduced, () => true);

  return (
    <div
      className={cn(
        'relative aspect-square w-full [mask-image:radial-gradient(closest-side,#000_40%,transparent_80%)] mix-blend-lighten',
        FILTER,
        SCALE,
        className,
      )}
    >
      <Image
        src={still}
        alt=""
        fill
        sizes="(min-width: 1024px) 33vw, 100vw"
        className="object-contain"
      />
      {!reduced && <Player service={service} src={src} still={still} />}
    </div>
  );
}

function Player({ service, src, still }: { service: string; src: string; still: string }) {
  const lowRef = useRef<HTMLVideoElement>(null);
  const highRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const first = lowRef.current;
    const second = highRef.current;
    const section = first?.closest('section');
    if (!first || !second || !section) return;
    const details = section.querySelector<HTMLDetailsElement>(`details[data-service="${service}"]`);
    if (!details) return;

    let low = first; // mostra o quadro `index`
    let high = second; // mostra o quadro `index + 1`, com opacidade = fração
    let index = -1;
    let frame = 0;
    let visible = false;
    let active = false;
    let since = 0; // quando ligou: o vaivém começa na pose original

    const seek = (video: HTMLVideoElement, n: number) => {
      video.currentTime = Math.min((n + 0.5) / FPS, video.duration - END_GAP);
    };

    const setIndex = (next: number) => {
      if (next === index) return;
      if (next === index + 1) {
        [low, high] = [high, low]; // o quadro de cima vira o de baixo
        seek(high, next + 1);
      } else if (next === index - 1) {
        [low, high] = [high, low];
        seek(low, next);
      } else {
        seek(low, next);
        seek(high, next + 1);
      }
      index = next;
      low.style.zIndex = '0';
      low.style.opacity = '1';
      high.style.zIndex = '1';
    };

    const tick = (now: number) => {
      frame = 0;
      if (!active) return;
      if (first.readyState >= 1 && second.readyState >= 1) {
        if (!since) since = now;
        const phase = ((now - since) / 1000 / PERIOD) * Math.PI * 2;
        const at = (first.duration - END_GAP) * RANGE * (1 - Math.cos(phase)) * 0.5 * FPS;
        const next = Math.floor(at);
        // Desempenho (2026-12-05): só troca de quadro quando os dois vídeos terminaram o seek
        // anterior; antes empilhava seeks a cada quadro e travava a página.
        if (!first.seeking && !second.seeking) setIndex(next);
        // relativo ao quadro mostrado (pode estar 1 atrás enquanto o seek termina)
        if (index >= 0) high.style.opacity = Math.min(Math.max(at - index, 0), 1).toFixed(3);
      }
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      const was = active;
      active = details.open && visible;
      if (active && !was) {
        first.preload = 'auto';
        second.preload = 'auto';
        since = 0;
        index = -1;
        if (!frame) frame = requestAnimationFrame(tick);
      }
      if (!active && was) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    // `toggle` não sobe na árvore: escuta na captura, na seção
    const onToggle = (event: Event) => {
      if (event.target === details) sync();
    };
    section.addEventListener('toggle', onToggle, true);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        sync();
      },
      { threshold: 0.35 },
    );
    io.observe(first);

    return () => {
      section.removeEventListener('toggle', onToggle, true);
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [service]);

  const props = {
    src,
    muted: true,
    playsInline: true,
    preload: 'none' as const,
    disablePictureInPicture: true,
    tabIndex: -1,
    // até o 1º quadro chegar, o pôster (a mesma imagem estática) fica à vista
    poster: still,
    className: 'absolute inset-0 size-full object-contain',
  };
  return (
    <>
      <video ref={lowRef} {...props} />
      <video ref={highRef} {...props} />
    </>
  );
}
