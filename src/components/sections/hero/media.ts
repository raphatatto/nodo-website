/**
 * Mídia de fundo do Hero — fonte única.
 *
 * `hero5` (fornecido pela usuária em 2026-11-30 em `public/videos/hero5.mp4` — e trocado por ela no
 * mesmo dia, com o mesmo nome —: 1920×1080, 30 fps, 4,1 s; o site usa a partir de 0,6 s, pedido
 * da usuária: começa no túnel com o rosto já se formando): túnel de metal, fitas que se moldam
 * no busto do Metal Human, que termina no busto e pose do 1º quadro do vídeo interativo
 * (`HeroFigure`, que assume a partir daí). Toca sozinho ao carregar (`HeroPlayer`).
 * **Ao trocar o vídeo original, gerar de novo a cópia do site** (não é lida direto de
 * `public/videos/`): corte `-ss 0.6`, H.264 1600×900 CRF 23, sem áudio, `faststart` →
 * `hero5-web.mp4` (3,5 s);
 * pôster = 1º quadro → `hero5-poster.jpg`; `blurDataURL` = pôster em 16×9; e remedir o busto
 * final para o encaixe do `HeroFigure`.
 * O pôster é o LCP e o que aparece sem JS, com movimento reduzido e com economia de dados.
 *
 * Origem e licença: ver docs/ASSETS.md.
 */
export type HeroMedia = {
  poster: {
    src: string;
    /** 16×9 px em WebP (~100 bytes): cor da cena enquanto o pôster carrega. */
    blurDataURL: string;
  };
  /** Vídeo que toca ao carregar; mesmo enquadramento do pôster. */
  video: { src: string };
  /** Ponto focal (`object-position`): a esfera e o busto estão no centro. */
  focus: string;
};

export const heroMedia: HeroMedia = {
  poster: {
    src: '/images/hero/hero5-poster.jpg',
    blurDataURL:
      'data:image/webp;base64,UklGRj4AAABXRUJQVlA4IDIAAAAwAQCdASoQAAkAAsBMJZwAA3AA/vWW5dz2lQjpKW9qPWx+w6Mw21Ra2LsD0YBg0S8AAA==',
  },
  video: { src: '/images/hero/hero5-web.mp4' },
  focus: '50% 50%',
};
