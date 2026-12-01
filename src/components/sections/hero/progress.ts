/**
 * Expressões CSS a partir de `--hero-progress` (0 → 1, definido pelo `HeroPlayer` no Hero: acompanha o vídeo e vai a 1 depois dele).
 * Usadas em `style` inline: não dependem do CSS global e, sem progresso (início, sem JS), dão 0.
 */

const p = 'var(--hero-progress, 0)';

/** 0 antes de `from`, sobe até 1 em `to` e fica. */
export function ramp(from: number, to: number) {
  return `clamp(0, calc((${p} - ${from}) / ${to - from}), 1)`;
}

/** Janela: entra em `from` (durante `fade`), fica, e sai até `to`. */
export function span(from: number, to: number, fade = 0.025) {
  return `min(${ramp(from, from + fade)}, clamp(0, calc((${to} - ${p}) / ${fade}), 1))`;
}
