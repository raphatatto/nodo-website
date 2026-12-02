import { site } from '@/config/site';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { cn } from '@/lib/cn';
import { MobileMenu } from './MobileMenu';
import { NavItems } from './NavItems';
import type { Theme } from './Section';

export type HeaderVariant = 'solid' | 'overlay';

/**
 * Header global (DS §09). Wordmark, navegação discreta e CTA "Iniciar um projeto".
 * Barra flutuante (pedidos da usuária em 2026-11-29): cápsula de vidro (Carbon translúcido +
 * desfoque) com bordas arredondadas, afastada do topo e das laterais — não encosta na borda da
 * tela. Legível sobre o vídeo, o Paper e as seções escuras. O `<header>` é só o trilho
 * transparente; o tema Dark fica na cápsula.
 * Compacta (2026-12-01, pedido da usuária: sobrava espaço vazio no meio): a partir de md a
 * cápsula abraça o conteúdo (`w-fit`) e fica centralizada; no celular segue na largura toda.
 * Navegação (2026-11-30): logotipo (Home) · Serviços · Projetos · Sobre · CTA "Iniciar um projeto",
 * em todas as páginas.
 * - `solid`: presa no topo (`sticky`) das páginas internas.
 * - `overlay`: fixa sobre a página inteira da Home (o Hero reserva a 1ª linha).
 * Adaptação ao tema da seção visível (header sticky): Etapa 5 (M10).
 */
export function Header({
  theme = 'dark',
  variant = 'solid',
}: {
  theme?: Theme;
  variant?: HeaderVariant;
}) {
  const { primary } = site.cta;
  const cta = primary.available ? (
    <Button href={primary.href} arrow className="rounded-sm px-5 py-2 text-small">
      {primary.label}
    </Button>
  ) : null;

  return (
    <header
      className={cn(
        'pointer-events-none top-0 z-40 px-gutter pt-3 md:pt-4',
        variant === 'overlay' ? 'fixed inset-x-0' : 'sticky',
      )}
    >
      <div
        data-theme={theme}
        className={cn(
          'pointer-events-auto mx-auto flex min-h-14 w-full max-w-layout items-center justify-between gap-6 rounded-md border border-white/15 bg-carbon/55 py-2 pr-2 pl-6 shadow-[0_1rem_2.5rem_-1rem_color-mix(in_srgb,var(--nodo-carbon)_45%,transparent)] backdrop-blur-xl backdrop-saturate-150 md:w-fit md:gap-12 lg:gap-16',
          // entrada sobre o Hero (Home)
          variant === 'overlay' && 'nodo-enter-down',
        )}
      >
        <Logo />
        <div className="flex items-center gap-4 lg:gap-8">
          <nav aria-label="Principal" className="hidden md:block">
            {/* barra mais quadrada (rounded-md, pedido da usuária em 2026-12-01) · aba atual: fundo claro na barra (o azul claro não contrasta sobre fundos claros) */}
            <NavItems
              className="flex items-center gap-1 text-small"
              itemClassName="rounded-sm px-4 hover:bg-white/10 hover:text-fg aria-[current=page]:bg-white/15 aria-[current=page]:text-fg"
            />
          </nav>
          {cta ? <div className="hidden md:block">{cta}</div> : null}
          <MobileMenu
            footer={
              <>
                {primary.available ? (
                  <Button href={primary.href} arrow className="w-full justify-between">
                    {primary.label}
                  </Button>
                ) : null}
                <p className="font-mono text-label text-muted uppercase">{site.concept}</p>
              </>
            }
          >
            <NavItems
              className="flex flex-col divide-y divide-line border-y border-line"
              itemClassName="w-full justify-between py-4 font-display text-h3 font-bold"
            />
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
