'use client';

import { useEffect, useRef } from 'react';
import {
  FINE_POINTER,
  IDLE_STOP_MS,
  MAX_DT,
  bindTexture,
  compileProgram,
  createScreenPaint,
  drawFullscreen,
  isMotionReduced,
} from '@/lib/screen-paint';

/**
 * Rastro líquido do mouse, portado do "ScreenPaint" da Home do lusion.co (engenharia reversa do
 * bundle público, 2026-12-01). Em todas as páginas: a simulação (`lib/screen-paint`) vira uma fita
 * iridescente (deslocamento RGB, mesma fórmula do `ScreenPaintDistortion` do original) num canvas
 * fixo sobre o site, sem capturar cliques. No Hero, `sections/hero/VideoDistortion` acrescenta o
 * borrão sobre o vídeo.
 *
 * Diferença para o original: o Lusion renderiza tudo em WebGL e por isso borra/refrata a própria
 * cena; aqui o site é DOM, então só a fita é desenhada por cima (não há textura da página para
 * distorcer).
 *
 * Só com mouse (hover + ponteiro fino), WebGL2 com render em half-float e sem movimento reduzido
 * (sistema ou `html[data-motion="reduced"]`). Sem isso, nada é criado. O loop só roda enquanto há
 * movimento recente e para sozinho quando o buffer se esgota.
 */

// Parâmetros do ScreenPaintDistortion (padrões do Lusion).
const RGB_SHIFT = 0.5;
const COLOR_MULTIPLIER = 10;
const SHADE = 1.25;

/**
 * Fita iridescente: o termo de cor do `ScreenPaintDistortion` do Lusion
 * (`sin(vel*40 + [0,2,4]*rgbShift) * smoothstep(.4,-.9,peso) * shade * |vel| * mult`), que lá é
 * somado à cena. Aqui vira cor + alfa (pré-multiplicado) para ficar visível em fundo claro e escuro.
 */
const SHOW_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_paint;
uniform float u_rgbShift;
uniform float u_colorMultiplier;
uniform float u_shade;
in vec2 v_uv;
out vec4 o;
void main() {
  vec4 data = texture(u_paint, v_uv);
  float weight = (data.z + data.w) * 0.5;
  vec2 vel = (0.5 - data.xy - 0.001) * 2.0 * weight;
  float t = clamp((weight - 0.4) / -1.3, 0.0, 1.0);
  float falloff = t * t * (3.0 - 2.0 * t);
  float strength = falloff * u_shade * max(abs(vel.x), abs(vel.y)) * u_colorMultiplier;
  vec3 rainbow = sin(vec3(vel.x + vel.y) * 40.0 + vec3(0.0, 2.0, 4.0) * u_rgbShift);
  float alpha = clamp(strength, 0.0, 1.0);
  vec3 color = 0.5 + 0.5 * rainbow;
  o = vec4(color * alpha, alpha);
}`;

export function MouseTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !window.matchMedia(FINE_POINTER).matches) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl) return;
    const paint = createScreenPaint(gl);
    const showProg = compileProgram(gl, SHOW_FRAG);
    if (!paint || !showProg) return;

    let px = 0;
    let py = 0;
    let lastMove = 0;
    let raf = 0;
    let last = 0;

    const resize = () => {
      const ok = paint.resize(window.innerWidth, window.innerHeight);
      canvas.width = Math.max(1, window.innerWidth >> 1);
      canvas.height = Math.max(1, window.innerHeight >> 1);
      return ok;
    };
    let sized = '';

    const stop = () => {
      paint.clear();
      canvas.style.visibility = 'hidden';
      raf = 0;
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, MAX_DT);
      last = now;

      const size = `${window.innerWidth}x${window.innerHeight}`;
      if (size !== sized) {
        sized = size;
        if (!resize()) return stop();
      }
      if (now - lastMove > IDLE_STOP_MS || isMotionReduced()) return stop();

      paint.step(dt, px, py);

      // fita no canvas visível
      bindTexture(gl, 0, paint.texture);
      gl.useProgram(showProg.p);
      gl.uniform1i(showProg.loc('u_paint'), 0);
      gl.uniform1f(showProg.loc('u_rgbShift'), RGB_SHIFT);
      gl.uniform1f(showProg.loc('u_colorMultiplier'), COLOR_MULTIPLIER);
      gl.uniform1f(showProg.loc('u_shade'), SHADE);
      drawFullscreen(gl, showProg, null, canvas.width, canvas.height);

      raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || isMotionReduced()) return;
      px = event.clientX;
      py = event.clientY;
      lastMove = performance.now();
      if (raf) return;
      // Começo de um novo traço: sem salto desde a última posição.
      sized = `${window.innerWidth}x${window.innerHeight}`;
      if (!resize()) return;
      paint.begin(px, py);
      canvas.style.visibility = 'visible';
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      lastMove = 0;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('webglcontextlost', onLost);
    return () => {
      document.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('webglcontextlost', onLost);
      cancelAnimationFrame(raf);
      paint.dispose();
    };
  }, []);

  return (
    // z-[90]: sobre o conteúdo e o Header (z-50); `pointer-events-none` mantém cliques e foco intactos.
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ visibility: 'hidden' }}
      className="pointer-events-none fixed inset-0 z-[90] h-full w-full"
    />
  );
}
