import { About } from '@/components/sections/About';
import { ContactCta } from '@/components/sections/ContactCta';
import { ScrollStack } from '@/components/layout/ScrollStack';
import { ScrollUncover } from '@/components/layout/ScrollUncover';
import { Expertise } from '@/components/sections/Expertise';
import { Hero } from '@/components/sections/hero/Hero';
import { Process } from '@/components/sections/Process';
import { Tagline } from '@/components/sections/Tagline';

/**
 * Home — síntese do site (reestruturação de 2026-11-30). Cada seção resume um assunto e leva à
 * página que o aprofunda:
 * 01 Hero (Carbon) · 02 Serviços → /expertise (Carbon, continua o Carbon do Metal Human) ·
 * faixa da frase "Creativity meets engineering." sobre vídeo (2026-12-01, sem número) ·
 * 03 Como trabalhamos → /studio#metodo (Paper) · 04 Sobre a NODO → /studio (Carbon) ·
 * 05 Contato → /contact (Navy) · Footer (Carbon). Labs saiu da Home (está no Footer). Projetos saiu
 * em 2026-11-30: sem projetos reais, a seção 03 virou o processo (`/work` segue fora do menu).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      {/* a faixa da frase sobe por cima dos serviços, uma tela sobre a outra (ScrollStack) */}
      <ScrollStack under={<Expertise />} over={<Tagline />} />
      {/* o processo (claro) sai de cima do Sobre (escuro), que já está parado embaixo */}
      <ScrollUncover top={<Process />} under={<About />} />
      <ContactCta handshake />
    </>
  );
}
