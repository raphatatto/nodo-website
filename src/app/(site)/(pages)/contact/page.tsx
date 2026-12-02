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
 * Sem coluna lateral (2026-12-02, pedido da usuária): só o formulário; o aviso de recebimento
 * indisponível, se for o caso, fica discreto abaixo dele.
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
                Três perguntas rápidas e pronto: leva menos de um minuto. Os detalhes a gente
                conversa depois.
              </p>
            </div>
            <div className="col-span-3 md:col-span-3 md:col-start-6 lg:col-span-3 lg:col-start-10">
              <ConnectionFigure labels={['Sua ideia', 'NODO']} caption="FIG. 007 — Conexão" />
            </div>
          </div>
        </Container>
      </Section>

      <Section className="lg:py-20" theme="light" aria-label="Formulário de contato">
        <Container className="flex flex-col gap-8">
          <div className="w-full max-w-5xl">
            <BriefingForm options={briefingConfig} privacy={site.legal.privacy} />
          </div>
          {configured ? null : (
            <p className="max-w-3xl border-l-2 border-accent-detail py-1 pl-4 text-small text-muted">
              <span className="font-mono text-label text-accent-detail uppercase">
                Recebimento indisponível no momento.
              </span>{' '}
              O formulário valida as informações, mas ainda não as envia nem armazena.
            </p>
          )}
        </Container>
      </Section>
    </>
  );
}
