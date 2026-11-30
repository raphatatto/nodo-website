import type { Metadata } from 'next';
import { briefingConfig, briefingDeliveryConfigured } from '@/config/briefing';
import { site } from '@/config/site';
import { ConnectionFigure } from '@/components/art/ConnectionFigure';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { BriefingForm } from './BriefingForm';

export const metadata: Metadata = {
  title: 'Iniciar um projeto',
  description:
    'Conte sobre o seu negócio e o que você quer construir: sites, sistemas, automações ou inteligência artificial sob medida.',
};

/*
 * /contact (Iniciar um projeto) — conversão, funcional e com baixa fricção (reestruturação de
 * 2026-11-30). Faixa Signal curta com a headline e o formulário em Paper (legibilidade).
 * A coluna lateral é honesta sobre o estado do recebimento e só lista canais oficiais existentes.
 */
export default function ContactPage() {
  const configured = briefingDeliveryConfigured();

  return (
    <>
      <Section
        theme="signal"
        data-motion-section="contact"
        aria-labelledby="contact-title"
        className="overflow-hidden lg:py-20"
      >
        <Container className="flex flex-col gap-10 lg:gap-12">
          <SectionLabel>Let’s connect</SectionLabel>
          <h1
            id="contact-title"
            className="font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.055em]"
          >
            <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
              <span data-reveal-line className="block">
                Vamos construir
              </span>{' '}
            </span>
            <span className="-my-[0.14em] block overflow-x-visible overflow-y-clip py-[0.14em]">
              <span data-reveal-line className="block">
                algo juntos<span className="text-blue-light">.</span>
              </span>
            </span>
          </h1>
          <div className="grid-editorial items-end gap-y-10">
            <div className="col-span-full flex flex-col gap-4 md:col-span-5 lg:col-span-6">
              <p className="max-w-lg text-body">
                Conte um pouco sobre o seu negócio e o que você precisa. Leva poucos minutos — e
                quanto mais contexto, melhor a primeira conversa.
              </p>
            </div>
            <div className="col-span-3 md:col-span-3 md:col-start-6 lg:col-span-3 lg:col-start-10">
              <ConnectionFigure labels={['Sua ideia', 'NODO']} caption="FIG. 007 — Conexão" />
            </div>
          </div>
        </Container>
      </Section>

      <Section className="lg:py-20" theme="light" aria-labelledby="briefing-title">
        <Container className="grid-editorial gap-y-12">
          <aside className="col-span-full flex flex-col gap-8 lg:col-span-4">
            <div className="flex flex-col gap-4">
              <SectionLabel>Briefing</SectionLabel>
              <h2
                id="briefing-title"
                className="font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.95] font-bold tracking-[-0.045em]"
              >
                Sobre o seu projeto
              </h2>
            </div>

            {configured ? (
              <p className="text-body text-muted">
                Recebemos as informações por este formulário e respondemos pelo e-mail ou WhatsApp
                informado.
              </p>
            ) : (
              <div className="flex flex-col gap-3 border-l-2 border-accent-detail py-1 pl-4">
                <p className="font-mono text-label text-accent-detail uppercase">
                  Recebimento indisponível no momento
                </p>
                <p className="text-small">
                  Este formulário já valida as informações, mas ainda não as envia nem armazena.
                  Quando o canal de recebimento estiver configurado, este aviso sai do ar.
                </p>
              </div>
            )}

            <dl className="flex flex-col divide-y divide-line border-y border-line text-small">
              <div className="flex flex-col gap-1 py-4">
                <dt className="font-mono text-label text-muted uppercase">Próximo passo</dt>
                <dd>
                  Lemos com atenção e retornamos para marcar uma conversa sobre o seu projeto.
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-4">
                <dt className="font-mono text-label text-muted uppercase">Seus dados</dt>
                <dd>Usados apenas para responder a este contato.</dd>
              </div>
              <div className="flex flex-col gap-1 py-4">
                <dt className="font-mono text-label text-muted uppercase">Contato direto</dt>
                <dd className="flex flex-col gap-1">
                  {site.contact.email ? (
                    <a href={`mailto:${site.contact.email}`} className="underline">
                      {site.contact.email}
                    </a>
                  ) : null}
                  {site.contact.socials.map((s) => (
                    <a
                      key={s.href}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {s.label}
                    </a>
                  ))}
                  {!site.contact.email && site.contact.socials.length === 0
                    ? 'E-mail e redes em breve.'
                    : null}
                </dd>
              </div>
            </dl>
          </aside>

          <div className="col-span-full lg:col-span-7 lg:col-start-6">
            <BriefingForm options={briefingConfig} privacy={site.legal.privacy} />
          </div>
        </Container>
      </Section>
    </>
  );
}
