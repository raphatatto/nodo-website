'use client';

import { cn } from '@/lib/cn';
import { KEYBOARD_ROWS, type KeyDef } from './keyboard-layout';

type KeyboardProps = {
  /** Teclas acesas agora (`KeyboardEvent.code`). */
  pressed: ReadonlySet<string>;
  onKeyClick: (key: KeyDef) => void;
  className?: string;
};

/**
 * Teclado HTML da Widoo.AI (2026-12-01). Acende a tecla que a pessoa digita (no teclado físico ou
 * no campo do chat) com um ponto Navy, como na referência; clicar numa tecla também digita.
 * Visual: o campo de texto é a entrada acessível, então o teclado é escondido de leitores de tela
 * e fica fora da ordem do Tab. Cada tecla leva `data-finger` para as mãos robóticas (próxima etapa).
 */
export function Keyboard({ pressed, onKeyClick, className }: KeyboardProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'mx-auto flex w-full max-w-3xl flex-col gap-1.5 rounded-md border border-line bg-surface p-2 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)] select-none sm:gap-2 sm:p-3',
        className,
      )}
    >
      {KEYBOARD_ROWS.map((row, r) => (
        <div key={r} className="flex gap-1.5 sm:gap-2">
          {row.map((key) => {
            const down = pressed.has(key.code);
            return (
              <button
                key={key.code}
                type="button"
                tabIndex={-1}
                data-key={key.code}
                data-finger={key.finger}
                // não tira o foco do campo do chat ao clicar
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onKeyClick(key)}
                style={{ flexGrow: key.w ?? 1, flexBasis: 0 }}
                className={cn(
                  'relative flex h-9 min-w-0 items-center justify-center rounded-sm border border-line bg-bg font-body text-small text-fg transition-[translate,background-color,box-shadow] duration-fast ease-out sm:h-12',
                  'shadow-[0_2px_0_0_var(--color-line)] hover:bg-paper motion-reduce:transition-none',
                  (key.w ?? 1) > 1 && 'text-label text-muted',
                  down && 'translate-y-0.5 bg-paper shadow-none',
                )}
              >
                <span className="truncate px-1">{key.label}</span>
                {/* ponto da tecla batida (o amarelo da referência vira o Navy da marca) */}
                <span
                  className={cn(
                    'pointer-events-none absolute top-1/2 left-1/2 grid h-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-pill bg-navy text-small font-bold text-white transition-[opacity,scale] duration-fast ease-out motion-reduce:transition-none sm:h-10',
                    // teclas largas (Apagar, Enviar, Shift, espaço): pílula; as outras, círculo
                    (key.w ?? 1) > 1 ? 'w-[85%]' : 'w-8 sm:w-10',
                    down ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
                  )}
                >
                  <span className="truncate px-1">{key.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
