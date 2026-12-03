import Image from 'next/image';
import { site } from '@/config/site';
import { cn } from '@/lib/cn';
import { media } from '@/lib/media';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { HandshakeReveal } from './HandshakeReveal';

/*
 * 05 — Contato · "O que vamos construir juntos?" — encerramento em Navy (DS §10, roteiro 7):
 * tipografia em escala grande, espaço negativo e um único CTA Paper/Navy.
 * O formulário completo vive em /contact (Home leve, CTA evidente). Reutilizado no fim de
 * todas as páginas internas, sempre com o mesmo CTA "Iniciar um projeto".
 * Escala compacta (pedido da usuária, 2026-11-30), como as demais seções da Home.
 * `knot-contact`: o The Knot retorna aqui na Etapa 6, se a cena estiver ativa.
 * Na Home (`handshake`, pedido da usuária em 2026-12-01): fundo preto puro, o mesmo da imagem do
 * aperto de mão (meio-tom × wireframe) ao lado do título, que funde sem borda. A imagem aparece aos
 * poucos ao entrar na tela (`HandshakeReveal`: fade longo e suave, com desfoque leve — a cortina
 * do centro saiu por ser brusca) e depois vive sozinha em CSS (`.handshake` em globals.css): o aperto "balança" de
 * tempos em tempos e uma faixa de luz azul varre as linhas.
 */

type ContactCtaProps = {
  /** Numeração editorial na Home ("05"); `null` nas páginas internas. */
  index?: string | null;
  /** Título em duas linhas (padrão: o da Home). O ponto final é adicionado em azul. */
  heading?: readonly [string, string];
  text?: string;
  /** Rótulo do CTA (padrão: `site.cta.primary.label`). */
  cta?: string;
  /** Home: fundo preto e a imagem do aperto de mão ao lado (no lugar das mãos quase se tocando). */
  handshake?: boolean;
};

const DEFAULT_HEADING = ['O que vamos', 'construir juntos?'] as const;
const DEFAULT_TEXT =
  'Conte um pouco sobre seu negócio, sua ideia ou o desafio que deseja resolver. Vamos encontrar a melhor maneira de transformar isso em uma solução.';

export function ContactCta({
  index = '05',
  heading = DEFAULT_HEADING,
  text = DEFAULT_TEXT,
  cta,
  handshake = false,
}: ContactCtaProps) {
  const { primary } = site.cta;
  const [first, second] = heading;
  // pontuação final em azul (".", "?" ou "!")
  const end = /[.?!]$/.exec(second)?.[0] ?? '.';
  const body = /[.?!]$/.test(second) ? second.slice(0, -1) : second;

  return (
    <Section
      id="contato"
      theme={handshake ? 'dark' : 'signal'}
      data-motion-section="contact"
      aria-labelledby="contact-title"
      // preto puro = fundo da imagem do aperto de mão (valor artístico pontual)
      className={cn('relative overflow-hidden lg:py-20', handshake && 'bg-[#000]')}
    >
      <Container
        className={cn(handshake && 'grid items-center gap-12 lg:grid-cols-12 lg:gap-x-grid')}
      >
        <div className={cn('flex flex-col gap-10 lg:gap-12', handshake && 'lg:col-span-7')}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionLabel index={index ?? undefined}>Let’s connect</SectionLabel>
            {/* "Everything is connected." só na Home: saiu das páginas internas em 2026-12-01 */}
            {handshake ? (
              <p className="font-mono text-label text-muted uppercase">{site.concept}</p>
            ) : null}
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

            {handshake ? null : (
              /*
               * Páginas internas (2026-12-01, pedido do usuário): as mãos — robótica e humana —
               * quase se tocando, no lugar do gráfico da FIG. 007. A foto fica com os próprios tons
               * (P&B, fundo claro) como uma prancha editorial sobre o Navy, sem legenda —
               * tingida de azul não combinou. Decorativa (o título diz tudo).
               */
              <figure
                aria-hidden="true"
                data-scene-anchor="knot-contact"
                className="col-span-full md:col-span-3 md:col-start-6 lg:col-span-4 lg:col-start-9"
              >
                <div data-media className="relative aspect-[520/412] w-full overflow-hidden">
                  <Image
                    src="/images/contact/hands-connection-v3.webp"
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 28vw, (min-width: 768px) 37vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </figure>
            )}
          </div>
        </div>
        {handshake ? <Handshake /> : null}
      </Container>
      {/* pé (Home): o preto puro se dissolve no Carbon do Footer */}
      {handshake ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-carbon"
        />
      ) : null}
    </Section>
  );
}

/** Aperto de mão ao lado do título (Home). Decorativo: o título já diz tudo. */
function Handshake() {
  return (
    <figure
      aria-hidden="true"
      className="handshake relative mx-auto aspect-[1122/1402] w-full max-w-sm overflow-hidden md:max-w-md lg:col-span-5 lg:max-w-none"
    >
      <div className="handshake-zoom absolute inset-0">
        {/* fundo preto e recorte: o multiply da faixa não pode passar da caixa que gira */}
        <div className="handshake-grip absolute inset-0 overflow-hidden bg-[#000]">
          <Image
            src={media('/images/contact/handshake.png')}
            alt=""
            fill
            sizes="(min-width: 1024px) 40vw, (min-width: 768px) 28rem, 24rem"
            className="object-contain"
          />
          {/*
           * faixa de luz: multiplica — o branco das linhas vira azul, o preto fica preto. Recuada
           * 1px das bordas: na linha de pixel parcial da borda o branco dela vazava como um fio.
           */}
          <div className="pointer-events-none absolute inset-px overflow-hidden">
            <div className="handshake-scan absolute inset-y-0 left-0 w-[300%] mix-blend-multiply" />
          </div>
        </div>
      </div>
      <HandshakeReveal />
    </figure>
  );
}
