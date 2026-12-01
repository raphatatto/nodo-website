import { aboutHome, differentiators } from '@/content/studio';
import { ConnectionFigure } from '@/components/art/ConnectionFigure';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { TopographyBackground } from '@/components/ui/backgrounds-topography';
import { SectionLabel } from '@/components/ui/SectionLabel';

/*
 * 04 — Sobre a NODO · "Criatividade e engenharia. No mesmo lugar."
 * Consolida as antigas Introduction e Studio da Home (reestruturação de 2026-11-30): quem somos,
 * como trabalhamos e os diferenciais em resumo; o aprofundamento (fundadores, método,
 * relacionamento) fica em /studio.
 * Escala compacta (pedido da usuária, 2026-11-30), como as demais seções da Home.
 * Mantém a linguagem da Introduction: título cromado (White → Silver → Blue Light) com máscara
 * de linha (`data-reveal-line`), a FIG. 002 (os dois polos e o nodo) e o reflexo do metal ao fundo.
 * Fundo topográfico animado (pedido da usuária, 2026-11-30): curvas de nível em Muted Ink que
 * reagem ao cursor (`ui/backgrounds-topography`), sob um véu Carbon para o texto seguir legível.
 */

function Line({ text, last }: { text: string; last?: boolean }) {
  // Máscara de linha (M01): o wrapper recorta e a linha interna sobe. O padding vertical com
  // margem negativa amplia a área de recorte (acentos, "ç") sem mudar o layout. Na base, folga
  // maior + padding no span cromado: o degradê precisa cobrir o descendente do "g" inteiro.
  const body = last && text.endsWith('.') ? text.slice(0, -1) : text;
  return (
    <span className="-mt-[0.14em] -mb-[0.26em] block overflow-x-visible overflow-y-clip pt-[0.14em] pb-[0.26em]">
      {/* cromado por linha (no span que anima: `background-clip` no pai some com o transform) */}
      <span
        data-reveal-line
        className="-mb-[0.18em] block bg-linear-to-b from-white via-silver to-blue-light bg-clip-text pb-[0.18em] text-transparent"
      >
        {body}
        {last && text.endsWith('.') ? <span className="text-accent-detail">.</span> : null}
      </span>
    </span>
  );
}

export function About() {
  const [first, second] = aboutHome.headline;
  const highlights = differentiators.filter((d) => d.home);

  return (
    <Section
      id="studio"
      theme="dark"
      data-motion-section="studio"
      aria-labelledby="about-title"
      spacing="none"
      className="relative isolate"
    >
      {/* a cor do container (Muted Ink) é a cor das linhas; o conteúdo volta para `text-fg` */}
      <TopographyBackground
        levels={14}
        speed={0.6}
        peak={0.8}
        // as curvas somem antes da borda de baixo: o canvas (camada própria) vazava uma linha de
        // pontos claros na divisa com o Contato
        className="py-section text-ink-muted lg:py-20 [&>canvas]:[mask-image:linear-gradient(to_bottom,#000_72%,transparent_96%)]"
      >
        {/*
         * Reflexo do metal (valores artísticos pontuais, herdados da Introduction): elipses Blue
         * Light e Silver suaves e Blue Deep no pé — a profundidade azulada do Metal Human.
         */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_55%_35%_at_50%_30%,color-mix(in_oklab,var(--nodo-blue-light)_9%,transparent),transparent_70%),radial-gradient(ellipse_80%_45%_at_50%_34%,color-mix(in_oklab,var(--nodo-silver)_7%,transparent),transparent_70%),radial-gradient(ellipse_60%_40%_at_80%_100%,color-mix(in_oklab,var(--nodo-blue-deep)_70%,transparent),transparent_70%)]"
        />
        {/*
         * Véu de leitura: escurece as linhas atrás dos blocos de texto (título no topo, parágrafos à
         * esquerda, lista à direita) e deixa o desenho aparecer nas bordas e entre as colunas.
         */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_30%_25%,color-mix(in_oklab,var(--nodo-carbon)_75%,transparent),transparent_75%),radial-gradient(ellipse_45%_55%_at_75%_70%,color-mix(in_oklab,var(--nodo-carbon)_70%,transparent),transparent_75%),radial-gradient(ellipse_40%_45%_at_22%_72%,color-mix(in_oklab,var(--nodo-carbon)_70%,transparent),transparent_75%)]"
        />
        {/* pé da seção (pedido da usuária, 2026-12-01): o Carbon se dissolve no preto puro do Contato da Home */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-linear-to-b from-transparent via-[#000]/50 to-[#000]"
        />
        <Container className="relative flex flex-col gap-10 text-fg lg:gap-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionLabel index="04">The Studio</SectionLabel>
            <p className="font-mono text-label text-muted uppercase">
              Design · Engineering · Intelligence
            </p>
          </div>

          <div className="grid-editorial">
            <h2
              id="about-title"
              className="col-span-full flex flex-col font-display text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.92] font-bold tracking-[-0.05em]"
            >
              <Line text={first} />{' '}
              <span className="block md:pl-[25%]">
                <Line text={second} last />
              </span>
            </h2>
          </div>

          <div className="grid-editorial gap-y-10 border-t border-line pt-8">
            <div className="col-span-full flex flex-col gap-6 md:col-span-5 lg:col-span-5">
              {aboutHome.paragraphs.map((p, i) => (
                <p
                  key={p}
                  data-reveal={i === 0 ? 'words' : 'up'}
                  className={i === 0 ? 'max-w-xl text-body' : 'max-w-xl text-small text-muted'}
                >
                  {p}
                </p>
              ))}
              <Button href="/studio" variant="secondary" arrow className="mt-2 self-start">
                Conheça a NODO
              </Button>
              <ConnectionFigure className="mt-4 hidden max-w-[14rem] md:flex" />
            </div>

            <div className="col-span-full flex flex-col gap-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
              <h3 className="font-mono text-label font-normal text-muted uppercase">
                Por que a NODO
              </h3>
              <ul className="flex flex-col divide-y divide-line border-y border-line">
                {highlights.map((d, i) => (
                  <li
                    key={d.name}
                    data-reveal="up"
                    className="flex flex-col gap-1 py-3.5 md:grid md:grid-cols-[3rem_1fr] md:gap-x-4"
                  >
                    <span className="font-mono text-label text-muted md:row-span-2 md:pt-1.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-body font-bold">{d.name}</span>
                    <span className="text-small text-muted">{d.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </TopographyBackground>
    </Section>
  );
}
