/** Tipos mínimos da API usada de `threejs-components` (o pacote não publica tipos). */
declare module 'threejs-components/build/cursors/tubes1.min.js' {
  export type TubesCursorOptions = {
    bloom?: { threshold?: number; strength?: number; radius?: number } | false;
    tubes?: {
      count?: number;
      minRadius?: number;
      maxRadius?: number;
      colors?: string[];
      material?: { metalness?: number; roughness?: number };
      lights?: { intensity?: number; colors?: string[] };
    };
    sleepRadiusX?: number;
    sleepRadiusY?: number;
    sleepTimeScale1?: number;
    sleepTimeScale2?: number;
  };

  export type TubesCursorApp = {
    three: { minPixelRatio: number; maxPixelRatio: number; resize: () => void };
    /** Libera listeners de ponteiro e o renderizador. */
    dispose: () => void;
  };

  export default function TubesCursor(
    canvas: HTMLCanvasElement,
    options?: TubesCursorOptions,
  ): TubesCursorApp;
}
