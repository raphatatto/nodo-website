/**
 * Chama `onReady` uma vez quando o vídeo estiver baixado por inteiro (ou quando o navegador
 * parar de baixar com dados suficientes para tocar até o fim). Usado pelo loader do Hero:
 * a animação só começa com os vídeos prontos, para não travar. Devolve a limpeza.
 */
export function whenBuffered(video: HTMLVideoElement, onReady: () => void) {
  const events = ['progress', 'canplaythrough', 'suspend', 'loadeddata'] as const;
  let done = false;

  const check = (event?: Event) => {
    if (done || !video.duration) return;
    const { buffered, duration } = video;
    const end = buffered.length ? buffered.end(buffered.length - 1) : 0;
    const full = buffered.length === 1 && buffered.start(0) < 0.1 && end >= duration - 0.25;
    // o navegador estima que toca até o fim sem parar: não precisa esperar baixar tudo
    const stalledButEnough =
      (event?.type === 'suspend' || event?.type === 'canplaythrough') && video.readyState >= 4;
    if (full || stalledButEnough) {
      done = true;
      cleanup();
      onReady();
    }
  };
  const cleanup = () => events.forEach((name) => video.removeEventListener(name, check));

  events.forEach((name) => video.addEventListener(name, check));
  check();
  return cleanup;
}
