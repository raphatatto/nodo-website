import type { Metadata } from 'next';
import { briefingConfig, briefingDeliveryConfigured } from '@/config/briefing';
import { site } from '@/config/site';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { BriefingForm } from './BriefingForm';

export const metadata: Metadata = {
  title: 'Iniciar um projeto',
  description:
    'Conte sobre o seu negócio e o que você quer construir: sites, sistemas, automações ou inteligência artificial sob medida.',
};

/*
 * /contact (Iniciar um projeto) — conversão, funcional e com baixa fricção (reestruturação de
 * 2026-11-30). Faixa Signal compacta (só título + uma linha, desde 2026-12-05) e o formulário em
 * Paper (legibilidade), numa coluna estreita de checkout.
 * Sem coluna lateral (2026-12-02, pedido da usuária): só o formulário; o aviso de recebimento
 * indisponível, se for o caso, fica discreto abaixo dele.
 */
export default function ContactPage() {
  const configured = briefingDeliveryConfigured();

  return (
    <>
      {/* faixa Signal compacta (2026-12-05, pedido da usuária): só o título e uma linha, abaixo
          da navbar; sem figura nem etiqueta */}
      <Section
        theme="signal"
        spacing="none"
        data-motion-section="contact"
        aria-labelledby="contact-title"
        className="pt-28 pb-10 lg:pt-32 lg:pb-12"
      >
        <Container className="flex flex-col gap-3">
          <h1
            id="contact-title"
            className="font-display text-[clamp(2rem,3.6vw,3.25rem)] leading-[0.95] font-bold tracking-[-0.05em]"
          >
            Vamos construir algo juntos<span className="text-blue-light">.</span>
          </h1>
          <p className="text-body text-muted">3 passos rápidos · menos de 1 minuto.</p>
        </Container>
      </Section>

      <Section
        theme="light"
        spacing="none"
        aria-label="Formulário de contato"
        className="py-12 lg:py-16"
      >
        <Container className="flex flex-col gap-8">
          <div className="w-full max-w-3xl">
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
