import type { Metadata } from 'next';
import { WidooAIChat } from '@/components/ai/WidooAIChat';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { SectionLabel } from '@/components/ui/SectionLabel';

export const metadata: Metadata = {
  title: 'Widoo.AI',
  description:
    'Widoo.AI: o assistente da WIDOO com inteligência artificial integrada. Em construção.',
};

/*
 * /ai — Widoo.AI (2026-12-01). Etapa 1: página, chat (sem IA ainda, com aviso honesto) e o teclado
 * HTML que reage ao que se digita. Próximas etapas: mãos robóticas teclando por cima do teclado e
 * a IA de verdade (as mãos também digitam a resposta).
 */
export default function WidooAIPage() {
  return (
    <Section theme="light" className="lg:py-20" aria-labelledby="ai-title">
      <Container className="flex flex-col gap-10 lg:gap-14">
        <div className="flex flex-col items-center gap-6 text-center">
          <SectionLabel>Widoo.AI · Em construção</SectionLabel>
          <h1
            id="ai-title"
            className="font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.055em]"
          >
            Pergunte para a WIDOO<span className="text-navy">.</span>
          </h1>
        </div>
        <WidooAIChat />
      </Container>
    </Section>
  );
}
