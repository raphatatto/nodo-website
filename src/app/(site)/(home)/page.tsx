import { About } from '@/components/sections/About';
import { ContactCta } from '@/components/sections/ContactCta';
import { Expertise } from '@/components/sections/Expertise';
import { Hero } from '@/components/sections/hero/Hero';
import { SelectedWork } from '@/components/sections/SelectedWork';

/**
 * Home — síntese do site (reestruturação de 2026-11-30). Cada seção resume um assunto e leva à
 * página que o aprofunda:
 * 01 Hero (Carbon) · 02 Serviços → /expertise (Carbon, continua o Carbon do Metal Human) ·
 * 03 Projetos → /work (Paper) · 04 Sobre a NODO → /studio (Carbon) · 05 Contato → /contact (Navy) ·
 * Footer (Carbon). Labs e Processo saíram da Home (Labs no Footer; Processo em /studio).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Expertise />
      <SelectedWork />
      <About />
      <ContactCta />
    </>
  );
}
