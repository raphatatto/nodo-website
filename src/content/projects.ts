import { media } from '@/lib/media';
import type { site } from '@/config/site';
import type { CoverRatio } from '@/components/work/ProjectCover';

/**
 * Projetos — fonte única para Selected Work, /work e /work/[slug] (futuras).
 *
 * Cases reais (`status: 'client' | 'own'`) vêm primeiro e só informam fatos autorizados (DS §12).
 * Os demais itens são CONCEITOS (estudos da WIDOO): não há clientes, métricas, resultados ou
 * depoimentos. Em /work, cases e estudos aparecem em seções separadas.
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
  {
    slug: 'energy-intelligence',
    index: '01',
    title: 'Energy Intelligence',
    service: 'Digital Products',
    status: 'concept',
    year: '2026',
    summary:
      'Painel de monitoramento de carga, consumo, distribuição e alarmes para operações de energia.',
    disciplines: ['Produto digital', 'Dashboard', 'Visualização de dados'],
    cover: {
      src: media('/projects/energy-intelligence/cover.jpg'),
      width: 1400,
      height: 900,
      alt: 'Conceito de dashboard de energia em um monitor, com curva de carga, consumo, diagrama de distribuição e resumo de alarmes.',
    },
    tone: 'dark',
    available: true,
    caseStudy: {
      context:
        'Operações de energia acompanham carga, consumo, equipamentos e alarmes — muitas vezes em telas e sistemas separados.',
      challenge:
        'Reunir em um único painel o que a equipe precisa ver primeiro, sem perder a leitura técnica dos dados.',
      solution:
        'Um painel de monitoramento com curva de carga, consumo por período, diagrama de distribuição, status de equipamentos e resumo de alarmes, organizado por prioridade de leitura.',
      figures: [
        { position: '42% 24%', zoom: 2, ratio: '4/3', caption: 'Curva de carga' },
        { position: '47% 54%', zoom: 2, ratio: '4/5', caption: 'Diagrama de distribuição' },
        { position: '73% 48%', zoom: 1.8, ratio: '16/9', caption: 'Resumo de alarmes' },
      ],
      technologies: null,
    },
  },
  {
    slug: 'intelligent-assistant',
    index: '02',
    title: 'Intelligent Assistant',
    service: 'Intelligence',
    status: 'concept',
    year: '2026',
    summary:
      'Assistente conversacional para consultar, resumir e gerar conteúdo a partir do conhecimento do negócio.',
    disciplines: ['IA aplicada', 'Interface conversacional', 'UX/UI'],
    cover: {
      src: media('/projects/intelligent-assistant/cover.jpg'),
      width: 2400,
      height: 1971,
      alt: 'Conceito de assistente de IA aberto em um notebook, com histórico de conversas e respostas geradas.',
    },
    tone: 'dark',
    available: true,
    caseStudy: {
      context:
        'O conhecimento de um negócio costuma estar espalhado em documentos, conversas e sistemas diferentes.',
      challenge:
        'Permitir consultar, resumir e gerar conteúdo a partir desse conhecimento em linguagem natural, com contexto e histórico.',
      solution:
        'Uma interface conversacional com histórico organizado por categorias, respostas estruturadas e o campo de pergunta sempre à mão.',
      figures: [
        { position: '36% 26%', zoom: 2.6, ratio: '4/5', caption: 'Histórico de conversas' },
        { position: '60% 27%', zoom: 2.5, ratio: '4/3', caption: 'Respostas geradas' },
      ],
      technologies: null,
    },
  },
  {
    slug: 'digital-experience',
    index: '03',
    title: 'Digital Experience',
    service: 'Web & Experience',
    status: 'concept',
    year: '2026',
    summary:
      'Site editorial com tipografia expressiva, fotografia de arquitetura e navegação essencial.',
    disciplines: ['Web experience', 'Direção de arte', 'Front-end'],
    cover: {
      src: media('/projects/digital-experience/cover.jpg'),
      width: 1800,
      height: 2250,
      alt: 'Conceito de página editorial em tons de azul, com fotografias de luz e sombra e o título “The color that builds”.',
    },
    tone: 'light',
    available: true,
    caseStudy: {
      context:
        'Marcas de arquitetura e design dependem da imagem e da tipografia para comunicar o que fazem.',
      challenge:
        'Criar uma presença editorial em que tipografia e fotografia tenham protagonismo sem comprometer a navegação.',
      solution:
        'Um site editorial em tons de azul, com tipografia expressiva, fotografia de luz e sombra e navegação essencial — índice, sobre, blog e contato.',
      figures: [
        { position: '50% 72%', zoom: 1.9, ratio: '16/9', caption: 'Tipografia expressiva' },
        { position: '42% 27%', zoom: 1.7, ratio: '4/3', caption: 'Fotografia de luz e sombra' },
        { position: '84% 21%', zoom: 3, ratio: '4/5', caption: 'Navegação essencial' },
      ],
      technologies: null,
    },
  },
  {
    slug: 'connected-operations',
    index: '04',
    title: 'Connected Operations',
    service: 'Automation',
    status: 'concept',
    year: '2026',
    summary:
      'Orquestração visual de fluxos que conectam dados, IA, aprovações e notificações entre ferramentas.',
    disciplines: ['Automação', 'Integrações', 'Workflows'],
    cover: {
      src: media('/projects/connected-operations/cover.jpg'),
      width: 1448,
      height: 1086,
      alt: 'Conceito de painel de automação com fluxo de nodos conectados, integrações e atividade recente.',
    },
    tone: 'dark',
    available: true,
    caseStudy: {
      context:
        'Aprovações, notificações e transferências de dados entre ferramentas ainda são feitas à mão em muitas operações.',
      challenge:
        'Tornar esses fluxos visíveis e automatizáveis, conectando dados, IA, aprovações e notificações em um só lugar.',
      solution:
        'Um editor visual de fluxos com nodos conectados, painel de integrações (CRM, ERP, planilhas e e-mail) e registro de atividade recente.',
      figures: [
        { position: '57% 38%', zoom: 1.6, ratio: '16/9', caption: 'Fluxo de nodos conectados' },
        { position: '88% 66%', zoom: 2.8, ratio: '4/5', caption: 'Integrações' },
        { position: '88% 40%', zoom: 2, ratio: '4/3', caption: 'Atividade recente' },
      ],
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
