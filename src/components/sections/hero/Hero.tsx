import { Section } from '@/components/layout/Section';
import { TubesCursor } from '@/components/ui/tubes-cursor';
import { HeroCopy } from './HeroCopy';
import { HeroMedia } from './HeroMedia';

/*
 * 00 — Hero · composição fotográfica (substitui o Hero B "The Knot" a pedido, 2026-11-28).
 * Fotografia em tela cheia e tipografia formam uma peça só: a headline em Display atravessa o
 * rosto (não há divisão texto | imagem). Sem legendas técnicas nem elementos decorativos.
 * - Posição vertical da headline: espaçadores flexíveis 5:2 a mantêm no terço central
 *   (boca/queixo) em qualquer altura de tela; em telas baixas eles encolhem até o mínimo.
 * - Camadas (de baixo para cima): vídeo em loop + gradientes (`HeroMedia`) → tubos pretos que
 *   seguem o cursor (`TubesCursor`) → conteúdo.
 * - Preparado para vídeo e transições de scroll: ver `HeroMedia` e `media.ts`.
 * - O Header global (variante `overlay`) ocupa a primeira linha (reservada no `HeroCopy`).
 */
export function Hero() {
  return (
    <Section
      theme="dark"
      spacing="none"
      data-motion-section="hero"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-bg"
    >
      <HeroMedia />

      {/* Tubos pretos (WebGL). Sem bloom o fundo do canvas é transparente: só os tubos aparecem
          sobre o vídeo claro. */}
      <TubesCursor preset="carbon" bloom={false} intensity={120} />

      {/* o conteúdo deixa o ponteiro passar até o canvas; links e botões continuam clicáveis */}
      <div className="pointer-events-none relative z-10 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <HeroCopy />
      </div>
    </Section>
  );
}
