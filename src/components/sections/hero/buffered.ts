/**
 * Quanto do vídeo já está baixado, de 0 a 1: o trecho contínuo desde o início dividido pela
 * duração (o que importa para tocar sem parar). Sem metadados ainda: 0. Usado pela porcentagem do
 * `HeroLoader`.
 */
export function bufferedFraction(video: HTMLVideoElement) {
  const { buffered, duration } = video;
  if (!duration || !Number.isFinite(duration) || !buffered.length) return 0;
  if (buffered.start(0) > 0.1) return 0;
  return Math.min(buffered.end(0) / duration, 1);
}

/**
 * O navegador se recusou a baixar o vídeo antes de tocar (Safari do iPhone ignora `preload`;
 * economia de dados): parou de baixar (`NETWORK_IDLE`) quase no começo, sem dados para tocar e sem
 * estar tocando. Aí não adianta esperar — o download só começa com o `play()`. Usado pelo loader
 * para não ficar até o prazo máximo esperando um download que não vem (2026-12-06).
 */
export function preloadRefused(video: HTMLVideoElement) {
  return (
    video.paused &&
    video.networkState === video.NETWORK_IDLE &&
    video.readyState < video.HAVE_FUTURE_DATA &&
    bufferedFraction(video) < 0.05
  );
}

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
    const refused = event?.type === 'suspend' && preloadRefused(video);
    if (full || stalledButEnough || refused) {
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
