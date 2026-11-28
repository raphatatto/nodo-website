/**
 * Mídia de fundo do Hero — fonte única (substitui o render do Hero B).
 *
 * Hoje: fotografia estática, que já é o **pôster** do futuro vídeo (Higgsfield). Quando o
 * vídeo chegar, ele entra em `HeroMedia` sobre este pôster, que continua servindo como LCP,
 * sem JS, com movimento reduzido e com economia de dados. O vídeo deve repetir o
 * enquadramento do pôster (mesmo ponto focal) para a troca não "pular".
 *
 * Origem e licença: registrar/confirmar em docs/ASSETS.md antes da publicação.
 */
export type HeroMedia = {
  poster: {
    src: string;
    /** 16×9 px em WebP (~100 bytes): cor da cena enquanto o pôster carrega. */
    blurDataURL: string;
  };
  /**
   * Ponto focal (`object-position`). O rosto fica entre ~48% e ~76% da largura: 62% o mantém
   * enquadrado do retrato 390 px ao 16:9; 40% na vertical preserva o rosto acima da headline
   * em telas mais largas que 16:9.
   */
  focus: string;
};

export const heroMedia: HeroMedia = {
  poster: {
    src: '/images/hero/hero-poster.jpg',
    blurDataURL:
      'data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAACwAQCdASoQAAkAAoBCJbACdACvWpQAAOJIw8ZZhrtF9s3l1xW1LkbGYr0YyeSkXxMODANaDPnP/ydsHEFx+VhL//LWVMtxN6ETmswDYW8J+SFvAAA=',
  },
  focus: '62% 40%',
};
