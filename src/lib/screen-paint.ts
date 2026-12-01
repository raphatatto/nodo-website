/**
 * Núcleo do "ScreenPaint" do lusion.co (engenharia reversa do bundle público, 2026-12-01),
 * compartilhado por `layout/MouseTrail` (fita sobre o site) e `sections/hero/VideoDistortion`
 * (borrão sobre o vídeo do Hero). Cada consumidor cria o seu próprio contexto WebGL2 e a sua
 * simulação; como as duas usam as mesmas coordenadas de janela e as mesmas entradas, o resultado é
 * o mesmo.
 *
 * O mouse "pinta" um buffer de velocidade (xy, centrado em 0,5) e pesos (zw) em 1/4 da janela
 * (RGBA16F, ping-pong). A cada quadro o buffer é empurrado pela própria velocidade (lida de uma
 * cópia em 1/8 com blur), perturbado por ruído curl e dissipado. Parâmetros = padrões do Lusion
 * (`properties.screenPaint*`).
 */

export const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';

/** Movimento reduzido: preferência do sistema ou controle do site (`html[data-motion="reduced"]`). */
export const isMotionReduced = () =>
  window.matchMedia(REDUCED).matches || document.documentElement.dataset.motion === 'reduced';

export const MAX_DT = 1 / 20;
/** Sem mover o mouse por este tempo (ms) o loop para e o buffer é zerado. */
export const IDLE_STOP_MS = 4000;

// Parâmetros do ScreenPaint (padrões do Lusion).
const PUSH_STRENGTH = 25;
const VELOCITY_DISSIPATION = 0.975;
const WEIGHT1_DISSIPATION = 0.95;
const WEIGHT2_DISSIPATION = 0.8;
const CURL_SCALE = 0.02;
const CURL_STRENGTH = 3;
const ACCELERATION_DISSIPATION = 0.8;
const RADIUS_DISTANCE_RANGE = 100;
const BLUR_STRENGTH = 8;

export type GL = WebGL2RenderingContext;
export type Program = { p: WebGLProgram; loc: (name: string) => WebGLUniformLocation | null };

/** Triângulo de tela cheia sem buffers: `v_uv` vai de 0 a 1 (y para cima). */
export const FULLSCREEN_VERT = `#version 300 es
precision highp float;
out vec2 v_uv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  v_uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export function compileProgram(gl: GL, fragment: string): Program | null {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vs = compile(gl.VERTEX_SHADER, FULLSCREEN_VERT);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  const p = gl.createProgram();
  if (!vs || !fs || !p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  const cache = new Map<string, WebGLUniformLocation | null>();
  const loc = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(p, name));
    return cache.get(name) ?? null;
  };
  return { p, loc };
}

/** Desenha o triângulo de tela cheia no destino (`null` = canvas) com o viewport dado. */
export function drawFullscreen(
  gl: GL,
  prog: Program,
  target: { fbo: WebGLFramebuffer; w: number; h: number } | null,
  width: number,
  height: number,
) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
  gl.viewport(0, 0, target ? target.w : width, target ? target.h : height);
  gl.useProgram(prog.p);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

export function bindTexture(gl: GL, unit: number, tex: WebGLTexture) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
}

/** `frag$n` do Lusion: desenha o segmento do mouse e avança o buffer (velocidade xy, pesos zw). */
const PAINT_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_low;
uniform sampler2D u_prev;
uniform vec2 u_texel;
uniform vec4 u_from;
uniform vec4 u_to;
uniform float u_push;
uniform vec3 u_diss;
uniform vec2 u_vel;
uniform float u_curlScale;
uniform float u_curlStrength;
in vec2 v_uv;
out vec4 o;

vec2 sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return vec2(length(pa - ba * h), h);
}
vec2 hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}
vec3 noised(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  vec2 ga = hash(i + vec2(0.0, 0.0));
  vec2 gb = hash(i + vec2(1.0, 0.0));
  vec2 gc = hash(i + vec2(0.0, 1.0));
  vec2 gd = hash(i + vec2(1.0, 1.0));
  float va = dot(ga, f - vec2(0.0, 0.0));
  float vb = dot(gb, f - vec2(1.0, 0.0));
  float vc = dot(gc, f - vec2(0.0, 1.0));
  float vd = dot(gd, f - vec2(1.0, 1.0));
  return vec3(
    va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * (va - vb - vc + vd),
    ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd) +
      du * (u.yx * (va - vb - vc + vd) + vec2(vb, vc) - va)
  );
}
void main() {
  vec2 res = sdSegment(gl_FragCoord.xy, u_from.xy, u_to.xy);
  vec2 radiusWeight = mix(u_from.zw, u_to.zw, res.y);
  float d = 1.0 - smoothstep(-0.01, radiusWeight.x, res.x);

  vec4 lowData = texture(u_low, v_uv);
  vec2 velInv = (0.5 - lowData.xy) * u_push;
  vec3 noise3 = noised(gl_FragCoord.xy * u_curlScale * (1.0 - lowData.xy));
  vec2 noise = noised(gl_FragCoord.xy * u_curlScale * (2.0 - lowData.xy * (0.5 + noise3.x) + noise3.yz * 0.1)).yz;
  velInv += noise * (lowData.z + lowData.w) * u_curlStrength;

  vec4 data = texture(u_prev, v_uv + velInv * u_texel);
  data.xy -= 0.5;
  vec4 delta = (u_diss.xxyz - 1.0) * data;
  vec2 newVel = u_vel * d;
  delta += vec4(newVel, radiusWeight.yy * d);
  delta.zw = sign(delta.zw) * max(vec2(0.004), abs(delta.zw));
  data += delta;
  data.xy += 0.5;
  o = clamp(data, 0.0, 1.0);
}`;

const COPY_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_tex;
in vec2 v_uv;
out vec4 o;
void main() { o = texture(u_tex, v_uv); }`;

/** Blur separável de 9 taps (pesos do Lusion). */
const BLUR_FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_tex;
uniform vec2 u_delta;
in vec2 v_uv;
out vec4 o;
void main() {
  vec4 color = texture(u_tex, v_uv) * 0.1633;
  vec2 delta = u_delta;
  color += texture(u_tex, v_uv - delta) * 0.1531;
  color += texture(u_tex, v_uv + delta) * 0.1531;
  delta += u_delta;
  color += texture(u_tex, v_uv - delta) * 0.12245;
  color += texture(u_tex, v_uv + delta) * 0.12245;
  delta += u_delta;
  color += texture(u_tex, v_uv - delta) * 0.0918;
  color += texture(u_tex, v_uv + delta) * 0.0918;
  delta += u_delta;
  color += texture(u_tex, v_uv - delta) * 0.051;
  color += texture(u_tex, v_uv + delta) * 0.051;
  o = color;
}`;

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type Targets = { paintA: Target; paintB: Target; lowA: Target; lowB: Target };

const fit = (v: number, a: number, b: number, c: number, d: number) =>
  c + Math.min(1, Math.max(0, (v - a) / (b - a))) * (d - c);

export type ScreenPaint = {
  /** Buffer atual (xy: velocidade centrada em 0,5 · zw: pesos). Vale depois de `step`. */
  readonly texture: WebGLTexture;
  /** Tamanho de um texel do buffer (em UV). */
  readonly texel: { x: number; y: number };
  /** Ajusta os buffers à janela (1/4 e 1/8). `false` se a GPU recusar. */
  resize: (width: number, height: number) => boolean;
  /** Começo de um traço: sem salto desde a última posição. */
  begin: (px: number, py: number) => void;
  /** Avança um quadro com o mouse em `px, py` (px CSS na janela). */
  step: (dt: number, px: number, py: number) => void;
  clear: () => void;
  dispose: () => void;
};

/** Cria a simulação num contexto WebGL2; `null` se faltar render em half-float ou um shader falhar. */
export function createScreenPaint(gl: GL): ScreenPaint | null {
  if (!(
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
  )) {
    return null;
  }
  const paintProg = compileProgram(gl, PAINT_FRAG);
  const copyProg = compileProgram(gl, COPY_FRAG);
  const blurProg = compileProgram(gl, BLUR_FRAG);
  if (!paintProg || !copyProg || !blurProg) return null;

  const makeTarget = (w: number, h: number): Target | null => {
    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!tex || !fbo) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
    return { tex, fbo, w, h };
  };
  const clearTarget = (t: Target) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    gl.viewport(0, 0, t.w, t.h);
    gl.clearColor(0.5, 0.5, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  const deleteTarget = (t: Target) => {
    gl.deleteTexture(t.tex);
    gl.deleteFramebuffer(t.fbo);
  };

  let targets: Targets | null = null;
  let width = 0;
  let height = 0;
  let curr: Target | null = null;
  let swap = false;
  const texel = { x: 1, y: 1 };

  // Estado do desenho, como no `ScreenPaint.update` do original.
  let prevX = 0;
  let prevY = 0;
  let fromX = 0;
  let fromY = 0;
  let fromR = 0;
  let toX = 0;
  let toY = 0;
  let toR = 0;
  let velX = 0;
  let velY = 0;

  const dispose = () => {
    if (targets) {
      deleteTarget(targets.paintA);
      deleteTarget(targets.paintB);
      deleteTarget(targets.lowA);
      deleteTarget(targets.lowB);
    }
    targets = null;
    curr = null;
  };

  const clear = () => {
    if (targets) {
      clearTarget(targets.paintA);
      clearTarget(targets.paintB);
      clearTarget(targets.lowA);
      clearTarget(targets.lowB);
    }
    velX = 0;
    velY = 0;
  };

  const resize = (w: number, h: number) => {
    if (targets && w === width && h === height) return true;
    dispose();
    width = w;
    height = h;
    const pw = Math.max(1, w >> 2);
    const ph = Math.max(1, h >> 2);
    const lw = Math.max(1, w >> 3);
    const lh = Math.max(1, h >> 3);
    const paintA = makeTarget(pw, ph);
    const paintB = makeTarget(pw, ph);
    const lowA = makeTarget(lw, lh);
    const lowB = makeTarget(lw, lh);
    if (!paintA || !paintB || !lowA || !lowB) return false;
    targets = { paintA, paintB, lowA, lowB };
    curr = paintA;
    texel.x = 1 / pw;
    texel.y = 1 / ph;
    clear();
    return true;
  };

  const begin = (px: number, py: number) => {
    prevX = px;
    prevY = py;
    if (!targets) return;
    toX = (px / width) * targets.paintA.w;
    toY = (1 - py / height) * targets.paintA.h;
    toR = 0;
  };

  const step = (dt: number, px: number, py: number) => {
    if (!targets) return;
    const { paintA, paintB, lowA, lowB } = targets;
    swap = !swap;
    const next = swap ? paintA : paintB;
    const prev = swap ? paintB : paintA;
    curr = next;

    const dist = Math.hypot(px - prevX, py - prevY);
    const maxRadius = Math.max(40, width / 20);
    const radius = (fit(dist, 0, RADIUS_DISTANCE_RANGE, 0, maxRadius) / height) * next.h;

    fromX = toX;
    fromY = toY;
    fromR = toR;
    toX = (px / width) * next.w;
    toY = (1 - py / height) * next.h;
    toR = radius;
    velX = velX * ACCELERATION_DISSIPATION + (toX - fromX) * dt * 0.8;
    velY = velY * ACCELERATION_DISSIPATION + (toY - fromY) * dt * 0.8;
    prevX = px;
    prevY = py;

    // 1) pinta/avança o buffer
    gl.useProgram(paintProg.p);
    bindTexture(gl, 0, lowA.tex);
    bindTexture(gl, 1, prev.tex);
    gl.uniform1i(paintProg.loc('u_low'), 0);
    gl.uniform1i(paintProg.loc('u_prev'), 1);
    gl.uniform2f(paintProg.loc('u_texel'), texel.x, texel.y);
    gl.uniform4f(paintProg.loc('u_from'), fromX, fromY, fromR, 1);
    gl.uniform4f(paintProg.loc('u_to'), toX, toY, toR, 1);
    gl.uniform1f(paintProg.loc('u_push'), PUSH_STRENGTH);
    gl.uniform3f(
      paintProg.loc('u_diss'),
      VELOCITY_DISSIPATION,
      WEIGHT1_DISSIPATION,
      WEIGHT2_DISSIPATION,
    );
    gl.uniform2f(paintProg.loc('u_vel'), velX, velY);
    gl.uniform1f(paintProg.loc('u_curlScale'), CURL_SCALE);
    gl.uniform1f(paintProg.loc('u_curlStrength'), CURL_STRENGTH);
    drawFullscreen(gl, paintProg, next, width, height);

    // 2) cópia em baixa resolução + blur separável (guia a advecção do próximo quadro)
    bindTexture(gl, 0, next.tex);
    gl.useProgram(copyProg.p);
    gl.uniform1i(copyProg.loc('u_tex'), 0);
    drawFullscreen(gl, copyProg, lowA, width, height);
    gl.useProgram(blurProg.p);
    gl.uniform1i(blurProg.loc('u_tex'), 0);
    bindTexture(gl, 0, lowA.tex);
    gl.uniform2f(blurProg.loc('u_delta'), (BLUR_STRENGTH / lowA.w) * 0.25, 0);
    drawFullscreen(gl, blurProg, lowB, width, height);
    bindTexture(gl, 0, lowB.tex);
    gl.uniform2f(blurProg.loc('u_delta'), 0, (BLUR_STRENGTH / lowA.h) * 0.25);
    drawFullscreen(gl, blurProg, lowA, width, height);
  };

  return {
    get texture() {
      return (curr ?? targets?.paintA)?.tex as WebGLTexture;
    },
    texel,
    resize,
    begin,
    step,
    clear,
    dispose,
  };
}
