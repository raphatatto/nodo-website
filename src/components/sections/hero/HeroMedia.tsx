import Image from 'next/image';
import { heroMedia } from './media';
import { HeroScrub } from './HeroScrub';

/**
 * Mídia de fundo do Hero (decorativa, atrás do conteúdo). `data-hero-media`: pôster (1º quadro,
 * esfera fechada) e, sobre ele, o <video> controlado pela rolagem (`HeroScrub`).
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
        <HeroScrub src={video.src} focus={focus} />
      </div>
    </div>
  );
}
