import Link from 'next/link';
import { site } from '@/config/site';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Container } from './Container';
import { NavItems } from './NavItems';
import { ArrowUpRight } from 'lucide-react';

const linkClass =
  'inline-flex min-h-10 items-center text-small transition-colors duration-fast ease-out hover:text-accent-detail';

/**
 * Footer global (DS §09/§11) — igual em todas as páginas (reestruturação de 2026-11-30):
 * WIDOO · Explore (as opções da navbar; Labs saiu do site em 2026-12-06) · Conecte-se (CTA e canais oficiais) · Legal.
 * Contato só com dados confirmados (DS §16): sem e-mail/redes definidos, "em breve".
 * O wordmark `widoo.` em escala de largura total fecha a página, recortado na base de propósito.
 * `© WIDOO` sem ano: com cacheComponents, `new Date()` em Server Component exigiria
 * render dinâmico, e um ano fixo envelhece.
 */
export function Footer() {
  const { primary } = site.cta;
  const { privacy } = site.legal;
  const { email, socials } = site.contact;

  return (
    <footer data-theme="dark" className="overflow-hidden border-t border-line">
      <Container className="flex flex-col gap-16 pt-16 lg:pt-24">
        <div className="grid-editorial gap-y-12">
          <div className="col-span-full flex flex-col gap-4 md:col-span-8 lg:col-span-5">
            <SectionLabel>WIDOO</SectionLabel>
            <p className="max-w-sm font-display text-h3 font-bold">
              {site.tagline.replace(/\.$/, '')}
              <span className="text-accent-detail">.</span>
            </p>
            <p className="max-w-sm text-small text-muted">{site.category}.</p>
          </div>

          <nav
            aria-label="Rodapé"
            className="col-span-2 flex flex-col gap-4 md:col-span-2 lg:col-span-2 lg:col-start-7"
          >
            <SectionLabel>Explore</SectionLabel>
            <NavItems
              items={site.nav}
              className="flex flex-col text-small"
              itemClassName="min-h-10"
            />
          </nav>

          <div className="col-span-2 flex flex-col gap-4 md:col-span-3 lg:col-span-2">
            <SectionLabel>Conecte-se</SectionLabel>
            <ul className="flex flex-col">
              {primary.available ? (
                <li>
                  <Link href={primary.href} className={linkClass}>
                    {primary.label}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="ml-1.5 inline size-[0.9em] align-baseline"
                    />
                  </Link>
                </li>
              ) : null}
              {email ? (
                <li>
                  <a href={`mailto:${email}`} className={linkClass}>
                    {email}
                  </a>
                </li>
              ) : null}
              {socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} rel="noopener noreferrer" target="_blank" className={linkClass}>
                    {s.label}
                  </a>
                </li>
              ))}
              {!email && socials.length === 0 ? (
                <li className="inline-flex min-h-10 items-center text-small text-muted">
                  E-mail e redes em breve.
                </li>
              ) : null}
            </ul>
          </div>

          <div className="col-span-full flex flex-col gap-4 md:col-span-3 lg:col-span-2">
            <SectionLabel>Legal</SectionLabel>
            {privacy.available ? (
              <Link href={privacy.href} className={linkClass}>
                {privacy.label}
              </Link>
            ) : (
              <p className="inline-flex min-h-10 items-center gap-2 text-small text-muted">
                {privacy.label}
                <span className="font-mono text-label uppercase">em breve</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 font-mono text-label text-muted uppercase">
          <p>© WIDOO</p>
          <p className="hidden sm:block">{site.concept}</p>
        </div>
      </Container>

      {/* wordmark de encerramento — o mesmo `widoo.` do header, em escala de página */}
      <Container aria-hidden="true" className="select-none">
        <p className="-mb-[0.08em] font-display text-[clamp(6rem,30vw,31rem)] leading-[0.8] font-bold tracking-[-0.07em]">
          widoo<span className="text-accent-detail">.</span>
        </p>
      </Container>
    </footer>
  );
}
