import type { ReactNode } from 'react';

/**
 * Tela que sai de cima da outra (pedido da usuária, 2026-12-01): a seção de cima (`top`) rola
 * normalmente e, ao sair, descobre a de baixo (`under`), que já está parada no lugar — o inverso
 * da `ScrollStack`. Na Home: "Como trabalhamos" (Paper) sai de cima de "Sobre" (Carbon).
 *
 * Só CSS (regras `.scroll-uncover` em globals.css): a de baixo é puxada 100svh para trás da última
 * tela da de cima e fica `sticky` no topo enquanto a de cima sai; um espaçador de 100svh no fim do
 * trilho dá o curso do sticky, então a página não fica mais longa. Funciona sem JS; com movimento
 * reduzido, fluxo normal. As entradas do `ScrollMotion` dentro da de baixo descontam esse atraso
 * (`at()` em ScrollMotion.tsx), para não tocarem escondidas.
 */
export function ScrollUncover({ top, under }: { top: ReactNode; under: ReactNode }) {
  return (
    <div className="scroll-uncover">
      <div className="scroll-uncover-top">{top}</div>
      <div className="scroll-uncover-track">
        <div className="scroll-uncover-under">{under}</div>
        <div aria-hidden="true" className="scroll-uncover-spacer" />
      </div>
    </div>
  );
}
