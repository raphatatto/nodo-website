import { About } from '@/components/sections/About';
import { ContactCta } from '@/components/sections/ContactCta';
import { ScrollUncover } from '@/components/layout/ScrollUncover';
import { Expertise } from '@/components/sections/Expertise';
import { Hero } from '@/components/sections/hero/Hero';
import { Process } from '@/components/sections/Process';
import { Tagline } from '@/components/sections/Tagline';

/**
 * Home — síntese do site (reestruturação de 2026-11-30). Cada seção resume um assunto e leva à
 * página que o aprofunda:
 * Topo: faixa "Creativity meets engineering." sobre o vídeo das mãos (com o loader) · 02 Serviços →
 * /expertise (preto) · Hero do robô (headline + Metal Human, logo abaixo dos Serviços, rolagem
 * normal) — os dois trocaram de lugar em 2026-12-01, a pedido da usuária ·
 * 03 Como trabalhamos → /studio#metodo (Paper) · 04 Sobre a WIDOO → /studio (Carbon) ·
 * 05 Contato → /contact (Navy) · Footer (Carbon). Labs saiu da Home (está no Footer). Projetos saiu
 * em 2026-11-30: sem projetos reais, a seção 03 virou o processo (`/work` segue fora do menu).
 */
export default function HomePage() {
  return (
    <>
      {/*
       * Topo → Serviços (2026-12-01, pedido da usuária: transição entre os dois): o topo fica
       * parado e "O que construímos" sobe por cima, enquanto o topo recua e escurece até o preto
       * que chega (regras `.hero-cover` em globals.css, só CSS de rolagem).
       */}
      <div className="hero-cover">
        <div className="hero-cover-hero">
          {/* topo: a faixa das mãos ("Creativity meets engineering."), trocada com o Hero em 2026-12-01 */}
          <Tagline />
        </div>
        <div className="hero-cover-next">
          {/*
           * Depois da entrada de "O que construímos" a rolagem volta ao normal (2026-12-02, pedido
           * da usuária): o Hero do robô vem logo abaixo, no fluxo, sem cortina nem seção presa
           * (antes ele subia por cima dos serviços pela `ScrollStack`, hoje sem uso na Home).
           */}
          <Expertise />
          <Hero />
        </div>
      </div>
      {/* o processo (claro) sai de cima do Sobre (escuro), que já está parado embaixo */}
      <ScrollUncover top={<Process />} under={<About />} />
      <ContactCta handshake />
    </>
  );
}
