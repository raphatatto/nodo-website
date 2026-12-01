import Image from 'next/image';
import { FOCUS_Y, heroMedia } from './media';
import { HeroPlayer } from './HeroPlayer';
import { VideoDistortion } from './VideoDistortion';

/**
 * Mídia de fundo do Hero (decorativa, atrás do conteúdo). `data-hero-media`: pôster (1º quadro,
 * esfera explodindo) e, sobre ele, o <video> que toca ao carregar (`HeroPlayer`).
 * O vídeo tem fundo preto: não há gradientes de legibilidade sobre ele.
 */
export function HeroMedia() {
  const { poster, video, focus } = heroMedia;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div data-hero-media className="absolute inset-0">
        <Image
          src={poster.src}
          alt=""
          fill
          preload
          sizes="100vw"
          placeholder="blur"
          blurDataURL={poster.blurDataURL}
          style={{ objectPosition: focus }}
          className="object-cover"
        />
        <HeroPlayer src={video.src} focus={focus} />
        <VideoDistortion fit="cover" focusY={FOCUS_Y} />
      </div>
    </div>
  );
}
