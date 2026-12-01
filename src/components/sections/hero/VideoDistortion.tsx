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
 * Distorção do mouse sobre um vídeo do Hero — o `ScreenPaintDistortion` do lusion.co (engenharia
 * reversa do bundle público, 2026-12-01): o vídeo é amostrado 9 vezes ao longo da velocidade do
 * mouse (borrão de movimento com jitter) usando o buffer de `lib/screen-paint`, em coordenadas de
 * janela. A cor iridescente do original já vem do `layout/MouseTrail`, por cima de tudo, então
 * aqui só há o borrão.
 *
 * Fica como irmão do `<video>` (mesma caixa, acima dele) e só aparece enquanto o mouse se mexe;
 * parado, o canvas some e o `<video>` original volta, sem custo. Como está dentro do mesmo
 * wrapper, herda a escala/respiração/blend do Hero. `fit`: `cover` (vídeo de fundo, `object-cover`
 * centrado) ou `fill` (Metal Human, `object-fill`).
 *
 * Só com mouse, WebGL2 com half-float e sem movimento reduzido; sem isso, não faz nada.
 */

// Parâmetros do ScreenPaintDistortion (padrões do Lusion).
const AMOUNT = 3;
const MULTIPLIER = 5;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_video;
uniform sampler2D u_paint;
uniform vec2 u_paintTexel;
uniform vec4 u_rect;
uniform vec2 u_cover;
uniform vec2 u_focus;
uniform float u_amount;
uniform float u_multiplier;
in vec2 v_uv;
out vec4 o;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 toSource(vec2 box) { return box * u_cover + (1.0 - u_cover) * u_focus; }
vec2 toScreen(vec2 box) {
  return vec2(u_rect.x + box.x * u_rect.z, 1.0 - (u_rect.y + (1.0 - box.y) * u_rect.w));
}
void main() {
  vec4 data = texture(u_paint, toScreen(v_uv));
  float weight = (data.z + data.w) * 0.5;
  vec2 vel = (0.5 - data.xy - 0.001) * 2.0 * weight;
  vec2 step = vel * u_amount / 4.0 * u_paintTexel * u_multiplier / u_rect.zw;
  vec2 jitter = vec2(hash(gl_FragCoord.xy), hash(gl_FragCoord.yx + 7.0));
  vec2 uv = v_uv + jitter * step;
  vec4 color = vec4(0.0);
  for (int i = 0; i < 9; i++) {
    color += texture(u_video, toSource(uv));
    uv += step;
  }
  o = vec4(color.rgb / 9.0, 1.0);
}`;

export function VideoDistortion({ fit, focusY = 0.5 }: { fit: 'cover' | 'fill'; focusY?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !window.matchMedia(FINE_POINTER).matches) return;

    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return;
    const paint = createScreenPaint(gl);
    const prog = compileProgram(gl, FRAG);
    const videoTex = gl.createTexture();
    if (!paint || !prog || !videoTex) return;

    gl.bindTexture(gl.TEXTURE_2D, videoTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    let px = 0;
    let py = 0;
    let lastMove = 0;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    let hasFrame = false;
    let shown = false;

    // O `<video>` é montado depois (o Hero decide por movimento reduzido/Save-Data): busca na hora.
    const findVideo = () => {
      const video = canvas.parentElement?.querySelector('video');
      return video && video.videoWidth > 0 ? video : null;
    };

    const stop = () => {
      shown = false;
      canvas.style.opacity = '0';
      paint.clear();
      raf = 0;
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, MAX_DT);
      last = now;
      const video = findVideo();
      if (!video || !onScreen || now - lastMove > IDLE_STOP_MS || isMotionReduced()) return stop();
      // O busto interativo busca um quadro novo a todo momento (`readyState` cai para 1), mas o
      // último quadro continua disponível: só espera se ainda não houve nenhum.
      if (video.readyState >= 2 || video.dataset.ready !== undefined) hasFrame = true;
      if (!hasFrame) {
        raf = requestAnimationFrame(frame);
        return;
      }

      const w = Math.max(1, canvas.offsetWidth);
      const h = Math.max(1, canvas.offsetHeight);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (!paint.resize(window.innerWidth, window.innerHeight)) return stop();
      paint.step(dt, px, py);

      bindTexture(gl, 0, videoTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      bindTexture(gl, 1, paint.texture);

      // caixa do canvas na janela (já com escala/respiração do Hero) e recorte do `object-cover`
      const rect = canvas.getBoundingClientRect();
      const boxAspect = w / h;
      const srcAspect = video.videoWidth / video.videoHeight;
      const coverX = fit === 'cover' && boxAspect < srcAspect ? boxAspect / srcAspect : 1;
      const coverY = fit === 'cover' && boxAspect > srcAspect ? srcAspect / boxAspect : 1;

      gl.useProgram(prog.p);
      gl.uniform1i(prog.loc('u_video'), 0);
      gl.uniform1i(prog.loc('u_paint'), 1);
      gl.uniform2f(prog.loc('u_paintTexel'), paint.texel.x, paint.texel.y);
      gl.uniform4f(
        prog.loc('u_rect'),
        rect.left / window.innerWidth,
        rect.top / window.innerHeight,
        rect.width / window.innerWidth,
        rect.height / window.innerHeight,
      );
      gl.uniform2f(prog.loc('u_cover'), coverX, coverY);
      // `object-position`: x centrado; y medido do topo (no GL o y sobe)
      gl.uniform2f(prog.loc('u_focus'), 0.5, 1 - focusY);
      gl.uniform1f(prog.loc('u_amount'), AMOUNT);
      gl.uniform1f(prog.loc('u_multiplier'), MULTIPLIER);
      drawFullscreen(gl, prog, null, w, h);
      // só aparece depois do 1º desenho: um canvas ainda vazio taparia o vídeo com preto
      if (!shown) {
        shown = true;
        canvas.style.opacity = '1';
      }

      raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || isMotionReduced() || !onScreen) return;
      px = event.clientX;
      py = event.clientY;
      lastMove = performance.now();
      if (raf || !findVideo()) return;
      // Começo de um novo traço: sem salto desde a última posição.
      if (!paint.resize(window.innerWidth, window.innerHeight)) return;
      paint.begin(px, py);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      lastMove = 0;
    };

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
    });
    visibility.observe(canvas);
    document.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('webglcontextlost', onLost);
    return () => {
      visibility.disconnect();
      document.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('webglcontextlost', onLost);
      cancelAnimationFrame(raf);
      paint.dispose();
      gl.deleteTexture(videoTex);
    };
  }, [fit, focusY]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-fast"
    />
  );
}
