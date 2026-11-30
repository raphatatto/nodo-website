import { site } from '@/config/site';
import { ConnectionFigure } from '@/components/art/ConnectionFigure';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';

/*
 * 05 — Contato · "O que vamos construir juntos?" — encerramento em Navy (DS §10, roteiro 7):
 * tipografia em escala grande, espaço negativo e um único CTA Paper/Navy.
 * O formulário completo vive em /contact (Home leve, CTA evidente). Reutilizado no fim de
 * todas as páginas internas, sempre com o mesmo CTA "Iniciar um projeto".
 * Escala compacta (pedido da usuária, 2026-11-30), como as demais seções da Home.
 * `knot-contact`: o The Knot retorna aqui na Etapa 6, se a cena estiver ativa.
 */

type ContactCtaProps = {
  /** Numeração editorial na Home ("05"); `null` nas páginas internas. */
  index?: string | null;
  /** Título em duas linhas (padrão: o da Home). O ponto final é adicionado em azul. */
  heading?: readonly [string, string];
  text?: string;
  /** Rótulo do CTA (padrão: `site.cta.primary.label`). */
  cta?: string;
};

const DEFAULT_HEADING = ['O que vamos', 'construir juntos?'] as const;
const DEFAULT_TEXT =
  'Conte um pouco sobre seu negócio, sua ideia ou o desafio que deseja resolver. Vamos encontrar a melhor maneira de transformar isso em uma solução.';

export function ContactCta({
  index = '05',
  heading = DEFAULT_HEADING,
  text = DEFAULT_TEXT,
  cta,
}: ContactCtaProps) {
  const { primary } = site.cta;
  const [first, second] = heading;
  // pontuação final em azul (".", "?" ou "!")
  const end = /[.?!]$/.exec(second)?.[0] ?? '.';
  const body = /[.?!]$/.test(second) ? second.slice(0, -1) : second;

  return (
    <Section
      id="contato"
      theme="signal"
      data-motion-section="contact"
      aria-labelledby="contact-title"
      className="relative overflow-hidden lg:py-20"
    >
      <Container className="flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionLabel index={index ?? undefined}>Let’s connect</SectionLabel>
          <p className="font-mono text-label text-muted uppercase">{site.concept}</p>
        </div>

        <h2
          id="contact-title"
          className="font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.055em]"
        >
          <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
            <span data-reveal-line className="block">
              {first}
            </span>{' '}
          </span>
          <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
            <span data-reveal-line className="block">
              {body}
              <span className="text-blue-light">{end}</span>
            </span>
          </span>
        </h2>

        <div className="grid-editorial items-end gap-y-10">
          <div className="col-span-full flex flex-col gap-6 md:col-span-5 lg:col-span-5">
            <p data-reveal="up" className="max-w-md text-body">
              {text}
            </p>
            {primary.available ? (
              <Button href={primary.href} arrow className="self-start">
                {cta ?? primary.label}
              </Button>
            ) : null}
          </div>

          <div className="col-span-3 md:col-span-3 md:col-start-6 lg:col-span-3 lg:col-start-10">
            <div data-scene-anchor="knot-contact">
              <ConnectionFigure labels={['Sua ideia', 'NODO']} caption="FIG. 007 — Conexão" />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
