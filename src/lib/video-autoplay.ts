/**
 * Autoplay de vídeo decorativo no celular (2026-12-06, pedido da usuária: o vídeo do topo não
 * tocava no celular). O Safari do iPhone é mais restrito que o Chrome:
 * - `muted` precisa estar no atributo, não só na propriedade (o React só seta a propriedade em
 *   vídeos criados no navegador) — `ensureMuted`;
 * - com Modo Economia de Energia (ou política de autoplay), o `play()` automático é recusado e o
 *   vídeo ficava parado no pôster para sempre. Um toque na página conta como gesto e libera:
 *   `playOnGesture` tenta de novo a cada gesto, até o vídeo tocar.
 */

/** Garante vídeo mudo como o Safari espera para tocar sozinho. */
export function ensureMuted(video: HTMLVideoElement) {
  video.muted = true;
  video.defaultMuted = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
}

const GESTURES = ['touchend', 'pointerup', 'click', 'keydown'] as const;

/**
 * A cada gesto da pessoa na página (toque, clique, tecla), chama `retry` — que deve tocar o vídeo
 * se ele ainda deveria estar tocando — até o vídeo começar a tocar de fato (`playing`); aí some.
 * Devolve a limpeza.
 */
export function playOnGesture(video: HTMLVideoElement, retry: () => void) {
  const onGesture = () => retry();
  const cleanup = () => {
    GESTURES.forEach((name) => document.removeEventListener(name, onGesture, true));
    video.removeEventListener('playing', cleanup);
  };
  GESTURES.forEach((name) =>
    document.addEventListener(name, onGesture, { capture: true, passive: true }),
  );
  video.addEventListener('playing', cleanup);
  return cleanup;
}
