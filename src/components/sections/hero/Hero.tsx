import { cn } from '@/lib/cn';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { HeroFigure } from './HeroFigure';

/*
 * Seção do robô · só o Metal Human interativo (pedido da usuária, 2026-12-01: sem texto e sem
 * botões). Fica no lugar da antiga faixa das mãos, logo depois de "O que construímos" (entra por
 * cima dela pela `ScrollStack`); a faixa das mãos está no topo e tem o h1 da página.
 * Sem o vídeo de transição (`hero5`: túnel → busto) por enquanto: o busto já está na tela e a
 * cabeça segue o cursor / olha em volta / respira (`MetalHumanVideo`, ligado ao
 * `[data-metal-human]` desta seção). Guardados sem uso até a usuária decidir — não apagar:
 * `HeroCopy` (headline, descrição e CTAs que ficavam aqui), `HeroMedia`, `HeroPlayer`, `progress.ts`.
 * - Sem JS / movimento reduzido / Save-Data: o pôster do busto.
 * - Camadas (de baixo para cima): preto → Metal Human (`HeroFigure`) → pé (dissolve no preto de
 *   "Como trabalhamos", logo abaixo).
 * - Manifesto em volta do busto (2026-12-01, pedido da usuária): a frase se divide em duas, uma
 *   metade de cada lado da cabeça (lg+; abaixo disso, empilhada no topo). Sem legendas (saíram a
 *   pedido da usuária). Nada por cima do busto. Copy provisória, a confirmar com a WIDOO.
 */

/**
 * Descida e tamanho do busto (2026-12-01): o encaixe do `HeroFigure` foi medido sobre o
 * enquadramento do vídeo de transição; a descida de 7cqh continua. Menor (75%, pedido da usuária:
 * "diminua ele"), encolhendo em direção à base da seção — os ombros continuam saindo por baixo,
 * então o corte do vídeo não aparece.
 * No celular (abaixo de md; 2026-12-06) o busto fica no tamanho cheio: com 75% sobrava uma faixa
 * preta grande entre o texto e a cabeça. Classes (e não estilo inline) para variar por tela.
 */
const LOWER = 'origin-bottom translate-y-[7cqh] md:scale-75';

export function Hero() {
  return (
    <Section
      theme="dark"
      spacing="none"
      data-motion-section="hero"
      data-metal-human
      aria-labelledby="metal-human-title"
      className="relative h-svh bg-bg"
    >
      {/* `container-type: size`: o Metal Human se posiciona em cqw/cqh */}
      <div
        style={{ containerType: 'size' }}
        className="relative isolate h-full overflow-hidden bg-[#000]"
      >
        {/* mesma descida de antes; o blend fica no grupo (o wrapper com transform isola o filho) */}
        <div className={cn(LOWER, 'pointer-events-none absolute inset-0 z-20 mix-blend-lighten')}>
          <HeroFigure />
        </div>
        {/* manifesto: uma metade de cada lado da cabeça; nunca por cima do busto */}
        {/* celular: mais perto do topo (2026-12-06; em 18% sobrava uma faixa preta vazia acima) */}
        <Container className="pointer-events-none absolute inset-x-0 top-[6%] z-30 md:top-[18%] lg:top-[42%]">
          <h2
            id="metal-human-title"
            className="grid gap-y-1 font-display text-h3 text-fg lg:grid-cols-12 lg:gap-x-grid lg:text-h2"
          >
            <span className="metal-look-left lg:col-span-4">Onde o humano</span>
            <span className="metal-look-right text-muted lg:col-span-4 lg:col-start-9 lg:text-right">
              encontra o digital.
            </span>
          </h2>
        </Container>
        {/*
         * pé: a base do busto se dissolve no preto puro de "Como trabalhamos" (preta desde
         * 2026-12-01) — as duas seções leem como uma só
         */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[28%] bg-linear-to-t from-[#000] from-10% to-transparent"
        />
      </div>
    </Section>
  );
}
