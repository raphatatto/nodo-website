import Image from 'next/image';
import { heroMedia } from './media';
import { HeroVideo } from './HeroVideo';

/**
 * Camadas de fundo do Hero (decorativas, atrás do conteúdo). Cada camada tem um papel e um
 * gancho próprio, para as transições de scroll da próxima etapa animarem sem mexer no layout:
 * - `data-hero-media`: a mídia — pôster e, sobre ele, o <video> em loop contínuo (`HeroVideo`).
 *   Câmera: escala, recorte e deslocamento no scroll.
 * - `data-hero-shade`: gradientes LOCAIS de legibilidade. Não escurecem a foto inteira:
 *   o brilho laranja de cima e o rosto ficam intactos; a sombra fica só onde há texto.
 *
 * Contraste medido sobre a foto (texto Paper): 2,4–3,2:1 no brilho da esquerda, 12–14:1 sobre
 * o rosto, 5–17:1 na base. Os gradientes levam a headline a ≥ 3:1 (texto grande, WCAG AA) e o
 * cabeçalho e a descrição a ≥ 4,5:1.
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
        <HeroVideo src={video.src} focus={focus} />
      </div>

      <div data-hero-shade className="absolute inset-0">
        {/* linha do Header: logotipo e navegação sobre o brilho */}
        <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-carbon/60 to-transparent" />
        {/* início da headline e etiqueta, à esquerda; o brilho acima da cabeça fica livre */}
        <div className="absolute inset-0 bg-radial-[ellipse_75%_60%_at_0%_54%] from-carbon/70 to-transparent to-80%" />
        {/* base: descrição, CTAs e a virada para a próxima página */}
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-carbon/90 via-carbon/40 to-transparent" />
      </div>
    </div>
  );
}
