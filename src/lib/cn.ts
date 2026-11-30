import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge precisa conhecer os tamanhos de texto do DS para não
 * confundir `text-h1` (font-size) com `text-fg` (cor) ao mesclar classes, e os raios do DS
 * para `rounded-pill` substituir o `rounded-sm` de um componente.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['hero', 'h1', 'h2', 'h3', 'body-lg', 'body', 'small', 'label'],
      radius: ['none', 'sm', 'md', 'pill'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
