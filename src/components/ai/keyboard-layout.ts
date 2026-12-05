/**
 * Teclado ABNT2 simplificado da Widoo.AI. Cada tecla é identificada pelo `KeyboardEvent.code`
 * (posição física, igual em qualquer idioma do sistema). `finger` já marca o dedo dono da tecla
 * na digitação de 10 dedos — para as mãos robóticas que vão teclar por cima (próxima etapa).
 */

export type Finger =
  | 'l-pinky'
  | 'l-ring'
  | 'l-middle'
  | 'l-index'
  | 'thumb'
  | 'r-index'
  | 'r-middle'
  | 'r-ring'
  | 'r-pinky';

export type KeyDef = {
  code: string;
  label: string;
  /** Caractere inserido ao clicar (sem `char`: tecla de função). */
  char?: string;
  /** Largura relativa (1 = tecla comum). */
  w?: number;
  finger: Finger;
};

const k = (code: string, label: string, finger: Finger, extra: Partial<KeyDef> = {}): KeyDef => ({
  code,
  label,
  char: label.length === 1 ? label.toLowerCase() : undefined,
  finger,
  ...extra,
});

export const KEYBOARD_ROWS: KeyDef[][] = [
  [
    k('Digit1', '1', 'l-pinky'),
    k('Digit2', '2', 'l-ring'),
    k('Digit3', '3', 'l-middle'),
    k('Digit4', '4', 'l-index'),
    k('Digit5', '5', 'l-index'),
    k('Digit6', '6', 'r-index'),
    k('Digit7', '7', 'r-index'),
    k('Digit8', '8', 'r-middle'),
    k('Digit9', '9', 'r-ring'),
    k('Digit0', '0', 'r-pinky'),
    k('Backspace', 'Apagar', 'r-pinky', { w: 1.6 }),
  ],
  [
    k('KeyQ', 'Q', 'l-pinky'),
    k('KeyW', 'W', 'l-ring'),
    k('KeyE', 'E', 'l-middle'),
    k('KeyR', 'R', 'l-index'),
    k('KeyT', 'T', 'l-index'),
    k('KeyY', 'Y', 'r-index'),
    k('KeyU', 'U', 'r-index'),
    k('KeyI', 'I', 'r-middle'),
    k('KeyO', 'O', 'r-ring'),
    k('KeyP', 'P', 'r-pinky'),
    k('BracketLeft', '´', 'r-pinky', { char: undefined }),
  ],
  [
    k('KeyA', 'A', 'l-pinky'),
    k('KeyS', 'S', 'l-ring'),
    k('KeyD', 'D', 'l-middle'),
    k('KeyF', 'F', 'l-index'),
    k('KeyG', 'G', 'l-index'),
    k('KeyH', 'H', 'r-index'),
    k('KeyJ', 'J', 'r-index'),
    k('KeyK', 'K', 'r-middle'),
    k('KeyL', 'L', 'r-ring'),
    k('Semicolon', 'Ç', 'r-pinky'),
    k('Enter', 'Enviar', 'r-pinky', { w: 1.6 }),
  ],
  [
    k('ShiftLeft', 'Shift', 'l-pinky', { w: 1.4 }),
    k('KeyZ', 'Z', 'l-pinky'),
    k('KeyX', 'X', 'l-ring'),
    k('KeyC', 'C', 'l-middle'),
    k('KeyV', 'V', 'l-index'),
    k('KeyB', 'B', 'l-index'),
    k('KeyN', 'N', 'r-index'),
    k('KeyM', 'M', 'r-index'),
    k('Comma', ',', 'r-middle'),
    k('Period', '.', 'r-ring'),
    k('IntlRo', '?', 'r-pinky', { char: '?' }),
  ],
  [k('Space', 'Português (BR)', 'thumb', { w: 6, char: ' ' })],
];

const ALL = KEYBOARD_ROWS.flat();

/** Teclas físicas "irmãs" que acendem a mesma tecla da tela. */
const ALIASES: Record<string, string> = {
  ShiftRight: 'ShiftLeft',
  NumpadEnter: 'Enter',
  Slash: 'IntlRo',
};

const BY_CHAR = new Map(
  ALL.filter((key) => key.char).map((key) => [key.char as string, key.code] as const),
);

/**
 * Tecla da tela para um evento de teclado: pelo `code` físico; sem ele (teclados virtuais do
 * celular costumam mandar `code` vazio), pelo caractere digitado.
 */
export function resolveKeyCode(code: string, key: string): string | null {
  const physical = ALIASES[code] ?? code;
  if (ALL.some((entry) => entry.code === physical)) return physical;
  return charToCode(key);
}

/** Tecla da tela para um caractere (acentos caem na letra base: "ã" → A). */
export function charToCode(char: string): string | null {
  if (!char) return null;
  const base = char.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (char.toLowerCase() === 'ç') return 'Semicolon';
  return BY_CHAR.get(base) ?? null;
}
