/**
 * Mídia de fundo do Hero — fonte única.
 *
 * Vídeo em loop (Higgsfield/Seedance 2.5, 11,6 s, H.264 sem áudio): mãos de mármore se aproximam,
 * as linhas douradas se conectam em glitch, tocam e voltam ao início — o último quadro emenda no
 * primeiro. Fica sobre o **pôster**, que é o 1º quadro do próprio vídeo: a troca não "pula". O pôster
 * é o LCP e o que aparece sem JS, com movimento reduzido e com economia de dados.
 *
 * Origem e licença: ver docs/ASSETS.md.
 */
export type HeroMedia = {
  poster: {
    src: string;
    /** 16×9 px em WebP (~100 bytes): cor da cena enquanto o pôster carrega. */
    blurDataURL: string;
  };
  /** Vídeo em loop contínuo; mesmo enquadramento do pôster. */
  video: { src: string };
  /**
   * Ponto focal (`object-position`). As mãos ficam entre ~40% e ~60% da largura: 50% as mantém
   * enquadradas do retrato ao 16:9.
   */
  focus: string;
};

export const heroMedia: HeroMedia = {
  poster: {
    src: '/images/hero/hero-loop-poster.jpg',
    blurDataURL:
      'data:image/webp;base64,UklGRkAAAABXRUJQVlA4IDQAAACwAQCdASoQAAkAAsBMJZwCdAEKfO0AAP7DlqjSykHQ4LKlCIbxFSiZNHtKXilySG/naVAA',
  },
  video: { src: '/images/hero/hero-loop.mp4' },
  focus: '50% 50%',
};
