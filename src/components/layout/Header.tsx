import { site } from '@/config/site';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { cn } from '@/lib/cn';
import { HeaderBar } from './HeaderBar';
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
 * Recolhível (2026-12-02, pedido da usuária, substitui a cápsula compacta de 2026-12-01): a barra
 * começa aberta, com o logo no centro e as opções dos dois lados; ao rolar para baixo recolhe e
 * fica só o logo, abrindo de novo ao subir ou passar o cursor (`HeaderBar`). No celular: logo +
 * botão do menu.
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
    <Button href={primary.href} arrow className="rounded-pill px-4 py-2 text-small xl:px-5">
      {primary.label}
    </Button>
  ) : null;

  // opções repartidas em volta do logo: as primeiras à esquerda, o resto (e o CTA) à direita
  const split = Math.ceil(site.nav.length / 2);
  const itemClassName =
    'rounded-pill px-3 xl:px-4 hover:bg-white/10 hover:text-fg aria-[current=page]:bg-white/15 aria-[current=page]:text-fg';

  return (
    <header
      className={cn(
        'pointer-events-none top-0 z-40 px-gutter pt-3 md:pt-4',
        variant === 'overlay' ? 'fixed inset-x-0' : 'sticky',
      )}
    >
      <HeaderBar
        theme={theme}
        // entrada sobre o Hero (Home)
        className={variant === 'overlay' ? 'widoo-enter-down' : undefined}
        left={
          <nav aria-label="Principal" className="hidden lg:block">
            <NavItems
              items={site.nav.slice(0, split)}
              className="flex items-center gap-1 text-small"
              itemClassName={itemClassName}
            />
          </nav>
        }
        // logo maior na barra (2026-12-06, pedido da usuária; o padrão do `Logo` é 1.75rem)
        logo={<Logo className="shrink-0 text-[2.25rem]" />}
        right={
          <>
            {site.nav.length > split ? (
              <nav aria-label="Principal, continuação" className="hidden lg:block">
                <NavItems
                  items={site.nav.slice(split)}
                  className="flex items-center gap-1 text-small"
                  itemClassName={itemClassName}
                />
              </nav>
            ) : null}
            {cta ? <div className="hidden lg:block">{cta}</div> : null}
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
          </>
        }
      />
    </header>
  );
}
