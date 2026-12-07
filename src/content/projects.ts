import type { site } from '@/config/site';
import type { CoverRatio } from '@/components/work/ProjectCover';

/**
 * Projetos — fonte única para Selected Work, /work e /work/[slug] (futuras).
 *
 * Cases reais (`status: 'client' | 'own'`) vêm primeiro e só informam fatos autorizados (DS §12).
 * Itens `concept` seriam estudos da WIDOO (sem clientes, métricas, resultados ou depoimentos), em
 * seção separada em /work. Os quatro estudos conceituais saíram em 2026-12-07 (pedido da usuária):
 * hoje só o case real Double A Challenge.
 *
 * `/work/[slug]` usa `generateStaticParams` + `getProject(slug)`; `available` liga o link.
 *
 * Cases conceituais: cenário, desafio e solução são HIPÓTESES de projeto descritas a partir
 * do que a imagem conceitual mostra. "Recursos visuais" são recortes da MESMA imagem —
 * nenhuma tela adicional é inventada. Sem tecnologias confirmadas (`technologies: null`).
 */
export type ProjectService = (typeof site.services)[number]['name'];

export type ProjectCoverImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

/** Bloco de apresentação de um case real: uma área do produto e suas telas. */
export type CaseShowcase = {
  title: string;
  text: string;
  images: ProjectCoverImage[];
  /** Frase real tirada da tela, em destaque (ex.: resposta da assistente). */
  quote?: string;
};

export type CaseFigure = {
  /** Enquadramento do detalhe (object-position + origem do zoom). */
  position: string;
  zoom: number;
  ratio: CoverRatio;
  caption: string;
};

export type CaseStudy = {
  context: string;
  challenge: string;
  solution: string;
  /** Recortes da capa (conceitos). Vazio = sem seção de recursos visuais. */
  figures: CaseFigure[];
  /** Frase-manifesto do case (cases com apresentação própria). */
  statement?: string;
  /** Fatos do projeto em números — só fatos verificáveis, nunca métricas inventadas. */
  facts?: { value: string; label: string }[];
  /** Apresentação do produto por áreas, com prints reais (cases reais). */
  showcase?: CaseShowcase[];
  /** Telas no celular, lado a lado. */
  mobile?: ProjectCoverImage[];
  /** O que a WIDOO fez no projeto (cases reais). */
  scope?: string;
  /** Quem esteve envolvido do lado do cliente, por papel. */
  team?: string[];
  /** null = sem tecnologias a declarar (estudo visual ou não divulgadas). */
  technologies: string[] | null;
};

export type Project = {
  slug: string;
  index: string;
  title: string;
  service: ProjectService;
  status: 'concept' | 'client' | 'own';
  /** Ano do estudo — não é data de entrega a cliente. */
  year: string;
  summary: string;
  disciplines: string[];
  cover: ProjectCoverImage;
  /** Atmosfera da capa (DS §07: cada case pode ter paleta própria). */
  tone: 'dark' | 'light';
  /** A página do case existe? Enquanto false, nada linka para /work/[slug]. */
  available: boolean;
  caseStudy: CaseStudy;
};

export const projects: Project[] = [
  /*
   * Double A Challenge (2026-12-02) — primeiro case real. O desafio (conteúdo, treinos, plano
   * alimentar, orientação médica) é do cliente e dos especialistas; a WIDOO fez a PLATAFORMA
   * (design, desenvolvimento e a assistente de IA). Prints capturados da plataforma no ar em
   * 2026-12-02 (desktop 1440×900 @2x, celular 390×844 @3x). O link do projeto não é publicado.
   * Imagens em public/ até subirem para o Blob (ver docs/ASSETS.md).
   */
  {
    slug: 'double-a-challenge',
    index: '01',
    title: 'Double A Challenge',
    service: 'Digital Products',
    status: 'client',
    year: '2026',
    summary:
      'A plataforma de um desafio de 15 dias que reúne treinos, plano alimentar, guia de suplementos e uma assistente de IA para a comunidade de uma criadora de conteúdo.',
    disciplines: ['Produto digital', 'UX/UI', 'Desenvolvimento web', 'IA aplicada'],
    cover: {
      src: '/projects/double-a-challenge/home.webp',
      width: 2400,
      height: 1500,
      alt: 'Tela de entrada do Double A Challenge: “Bem-vinda ao Double A.”, o progresso do dia 3 de 15 e o botão Entrar, sobre uma foto em tons de azul.',
    },
    tone: 'dark',
    available: true,
    caseStudy: {
      context:
        'Uma criadora de conteúdo se uniu a uma nutricionista, uma personal trainer e um médico para lançar um desafio de 15 dias para as suas seguidoras. O conteúdo era deles; faltava o lugar onde tudo isso ia acontecer.',
      challenge:
        'Reunir o trabalho de quatro especialistas em uma experiência simples de usar todos os dias, pensada para o celular — e conseguir responder as dúvidas de uma comunidade inteira ao mesmo tempo.',
      solution:
        'Desenhamos e desenvolvemos a plataforma do desafio: uma jornada de 15 dias organizada em Hoje, Alimentação, Treino e Medicina, com calendário de treinos, plano alimentar por faixas, guia de suplementos e uma assistente de IA que responde com base no plano do desafio.',
      statement:
        'Uma criadora de conteúdo, uma nutricionista, uma personal trainer e um médico criaram o desafio. Nós criamos o lugar onde ele acontece.',
      facts: [
        { value: '15', label: 'dias de jornada' },
        { value: '04', label: 'especialistas em uma plataforma' },
        { value: '03', label: 'faixas de plano alimentar' },
        { value: '24h', label: 'de assistente de IA' },
      ],
      showcase: [
        {
          title: 'Uma jornada de 15 dias',
          text: 'Logo na entrada, a participante sabe onde está: o dia do desafio, a data de hoje e o caminho até o fim, em uma linha do tempo de 15 etapas que acompanha toda a plataforma.',
          images: [
            {
              src: '/projects/double-a-challenge/home.webp',
              width: 2400,
              height: 1500,
              alt: 'Tela de entrada com a saudação “Bem-vinda ao Double A.” e a linha do tempo do desafio no dia 3 de 15.',
            },
          ],
        },
        {
          title: 'Treino',
          text: 'Um calendário com a divisão dos treinos de cada dia do desafio e fichas por grupo muscular, cada uma com o mapa dos músculos trabalhados e a lista de exercícios.',
          images: [
            {
              src: '/projects/double-a-challenge/treino-calendario.webp',
              width: 2400,
              height: 1500,
              alt: 'Calendário “Divisão dos treinos” de 30 de novembro a 14 de dezembro, com o dia de hoje destacado e a legenda dos tipos de treino.',
            },
            {
              src: '/projects/double-a-challenge/treino-cards.webp',
              width: 2400,
              height: 1500,
              alt: 'Cards “Seus treinos”: Treino A e Treino MMSS geral, com ilustrações do corpo destacando em azul os músculos trabalhados.',
            },
          ],
        },
        {
          title: 'Alimentação',
          text: 'O plano alimentar organizado em três faixas por peso. A participante escolhe a sua e vê as metas do dia e as quantidades de cada refeição, sem precisar contar calorias.',
          images: [
            {
              src: '/projects/double-a-challenge/alimentacao-faixas.webp',
              width: 2400,
              height: 1500,
              alt: 'Seção “Encontre a sua faixa” com as faixas A, B e C, a Faixa B selecionada e as metas do dia: energia, proteína, carboidrato e gordura.',
            },
          ],
        },
        {
          title: 'Medicina',
          text: 'A área do médico do desafio, com guia de suplementos, conteúdos sobre emagrecimento e performance e benefícios exclusivos para as participantes.',
          images: [
            {
              src: '/projects/double-a-challenge/medicina.webp',
              width: 2400,
              height: 1500,
              alt: 'Página Medicina com a apresentação do médico do desafio e o início do Guia de Suplementos.',
            },
          ],
        },
        {
          title: 'Assistente de IA',
          text: 'Uma assistente que tira dúvidas sobre o plano a qualquer hora, com sugestões de perguntas e respostas a partir das orientações do desafio — e que encaminha casos individuais para a nutricionista.',
          quote: 'Quer ajuda para montar um jantar com a sua faixa?',
          images: [
            {
              src: '/projects/double-a-challenge/ai-inicio.webp',
              width: 2400,
              height: 1500,
              alt: 'Janela da AI assistant de nutrição: “Olá! Como posso ajudar?”, com sugestões de perguntas e o campo “Escreva sua dúvida”.',
            },
            {
              src: '/projects/double-a-challenge/ai-conversa.webp',
              width: 2400,
              height: 1500,
              alt: 'Resposta da AI assistant sobre carboidrato no jantar, com as porções de cada faixa e dicas para dar certo.',
            },
          ],
        },
      ],
      mobile: [
        {
          src: '/projects/double-a-challenge/mobile-home.webp',
          width: 1170,
          height: 2532,
          alt: 'Tela de entrada no celular, com a saudação e o progresso do desafio.',
        },
        {
          src: '/projects/double-a-challenge/mobile-treino.webp',
          width: 1170,
          height: 2532,
          alt: 'Página Treino no celular, com a personal trainer, o calendário do desafio e a navegação inferior.',
        },
        {
          src: '/projects/double-a-challenge/mobile-ai.webp',
          width: 1170,
          height: 2532,
          alt: 'Assistente de IA no celular respondendo como encontrar a faixa do plano alimentar.',
        },
      ],
      scope: 'Design e desenvolvimento da plataforma e da assistente de IA.',
      team: ['Criadora de conteúdo', 'Nutricionista', 'Personal trainer', 'Médico'],
      figures: [],
      technologies: null,
    },
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Próximo projeto (circular) — navegação ao fim do case. */
export function getNextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length]!;
}

export const statusLabel: Record<Project['status'], string> = {
  concept: 'Conceito',
  client: 'Cliente',
  own: 'Projeto próprio',
};
