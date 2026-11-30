/**
 * Mídia de fundo do Hero — fonte única.
 *
 * `metal-bola` (fornecido pela usuária em 2026-11-29, 1280×720, 24 fps, 10 s): a esfera de bolas
 * cromadas explode, vira clarão, atravessa um túnel de metal e o metal se molda no busto do Metal
 * Human — termina no mesmo busto e pose do 1º quadro do vídeo interativo (`HeroFigure`), que
 * assume a partir daí. Controlado pela rolagem em `HeroScrub`; recodificado para busca quadro a
 * quadro: H.264 só com quadros-chave (`-g 1`), sem áudio — 3,9 MB. O **pôster** é o 1º quadro:
 * a troca não "pula". O pôster é o LCP e o que aparece sem JS, com movimento reduzido e com
 * economia de dados.
 *
 * Origem e licença: ver docs/ASSETS.md.
 */
export type HeroMedia = {
  poster: {
    src: string;
    /** 16×9 px em WebP (~100 bytes): cor da cena enquanto o pôster carrega. */
    blurDataURL: string;
  };
  /** Vídeo controlado pela rolagem; mesmo enquadramento do pôster. */
  video: { src: string };
  /** Ponto focal (`object-position`): a esfera e o busto estão no centro. */
  focus: string;
};

export const heroMedia: HeroMedia = {
  poster: {
    src: '/images/hero/metal-bola-poster.jpg',
    blurDataURL:
      'data:image/webp;base64,UklGRkIAAABXRUJQVlA4IDYAAADQAQCdASoQAAkAA4BaJaQAAqH2CyS8AAD++cjv0BYGHbkLPHOls1r25WySjrktCeZrT8AAAAA=',
  },
  video: { src: '/images/hero/metal-bola-scrub.mp4' },
  focus: '50% 50%',
};
