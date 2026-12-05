/**
 * Estúdio — posicionamento, pilares, manifesto e método.
 * Fonte: WIDOO/README.md §01 (estratégia), §02 (manifesto, banco de frases) e §11 (processo).
 * Não inventar equipe, escritórios, anos de experiência, números ou clientes (DS §16).
 */

/** /studio. DS §11 — copy de partida "Estúdio". */
export const positioning = {
  /** Duas frases, cada uma em duas linhas (composição editorial da Introduction). */
  headline: [
    ['Pensamos como', 'criativos.'],
    ['Construímos como', 'engenheiros.'],
  ],
  summary:
    'Somos um estúdio independente que conecta design, desenvolvimento e inteligência para resolver desafios reais.',
} as const;

/** DS §01 — Três pilares. */
export const pillars = [
  { index: '01', name: 'Design', text: 'Tornar soluções claras, úteis e memoráveis.' },
  {
    index: '02',
    name: 'Engineering',
    text: 'Construir sistemas confiáveis, integrações e produtos que funcionam.',
  },
  {
    index: '03',
    name: 'Intelligence',
    text: 'Aplicar automação, dados e IA quando existe uma necessidade real.',
  },
] as const;

/** DS §02 — Manifesto (título usado em /studio; texto completo em `manifestoFull`). */
export const manifesto = {
  headline: ['Independent by nature.', 'Connected by design.'],
  lines: [
    'Acreditamos que tudo começa com uma conexão.',
    'Entre uma ideia e uma possibilidade. Entre criatividade e engenharia. Entre pessoas e tecnologia.',
    'Questionamos o convencional. Exploramos novas possibilidades. Construímos com propósito.',
  ],
} as const;

/** Home — 04 Sobre a WIDOO (reestruturação de 2026-11-30). Consolida Introduction e Studio. */
export const aboutHome = {
  headline: ['Criatividade e engenharia.', 'No mesmo lugar.'],
  paragraphs: [
    'Somos um estúdio independente que conecta design, tecnologia e estratégia para construir soluções digitais personalizadas.',
    'Acreditamos que cada negócio possui desafios únicos. Por isso, desenvolvemos soluções a partir das necessidades reais de cada cliente, combinando qualidade técnica, sofisticação visual e acompanhamento próximo.',
  ],
} as const;

/**
 * Diferenciais — DS §01 ampliado na reestruturação de 2026-11-30.
 * `home: true` = destacados no resumo da Home; a lista completa fica em /studio.
 */
export const differentiators = [
  {
    name: 'Desenvolvimento personalizado',
    text: 'Cada solução nasce das necessidades do seu negócio, não de um modelo pronto.',
    home: true,
  },
  {
    name: 'Design e engenharia integrados',
    text: 'Quem projeta a experiência trabalha junto com quem constrói o sistema.',
    home: true,
  },
  {
    name: 'Contato direto com os fundadores',
    text: 'Você conversa com quem decide e constrói, do primeiro contato à entrega.',
    home: true,
  },
  {
    name: 'Visão estratégica de negócio',
    text: 'Começamos pelo problema a resolver; a tecnologia vem depois.',
    home: true,
  },
  {
    name: 'Domínio de tecnologias e integrações',
    text: 'Sites, sistemas, automações e IA conectados às ferramentas que você já usa.',
    home: false,
  },
  {
    name: 'Transparência',
    text: 'Escopo, prazos e decisões combinados com clareza durante todo o projeto.',
    home: false,
  },
  {
    name: 'Suporte e evolução contínua',
    text: 'Acompanhamos a solução depois da entrega e a evoluímos com o seu negócio.',
    home: true,
  },
] as const;

/**
 * Fundadores (2026-12-01): só nome e foto, por pedido — sem cargo nem descrição.
 * Leandro = 01, Raphaela = 02. Fotos em public/ — subir para o Blob depois.
 */
export type Founder = {
  name: string;
  /** `position`: `object-position` do recorte 4:5 (as fotos têm proporções diferentes). */
  photo: { src: string; alt: string; position?: string };
};

export const founders: Founder[] = [
  {
    name: 'Leandro Salazar',
    photo: {
      src: '/images/founders/leandro-salazar.webp',
      alt: 'Retrato de Leandro Salazar, de perfil, com jaqueta caramelo.',
      position: '50% 40%',
    },
  },
  {
    name: 'Raphaela Tatto',
    photo: {
      src: '/images/founders/raphaela-tatto.webp',
      alt: 'Retrato de Raphaela Tatto, sorrindo, com camisa listrada.',
      position: '50% 20%',
    },
  },
];

/** /studio — relacionamento de longo prazo (reestruturação de 2026-11-30). */
export const relationship = {
  headline: 'A entrega é o começo.',
  text: 'Uma solução digital precisa acompanhar o negócio. Depois da entrega, seguimos por perto: documentamos o que foi construído, acompanhamos o uso e combinamos a manutenção e as próximas evoluções de acordo com o que faz sentido para você.',
  points: [
    { name: 'Suporte', text: 'Canal direto para dúvidas e ajustes depois da entrega.' },
    {
      name: 'Manutenção',
      text: 'Atualizações e cuidados para a solução continuar estável e segura.',
    },
    { name: 'Evolução', text: 'Novas funcionalidades planejadas conforme o negócio cresce.' },
  ],
} as const;

/** Process — etapas definidas na Etapa 4; detalhe de DS §11 (Processo de trabalho). */
export const process = {
  headline: 'From idea to impact.',
  subline: 'Da ideia ao impacto.',
  steps: [
    {
      index: '01',
      name: 'Discover',
      text: 'Entendemos o negócio e identificamos as necessidades.',
      detail: 'Desafio, usuários, restrições e critérios de sucesso.',
      image: '/images/process/discover.webp',
    },
    {
      index: '02',
      name: 'Design',
      text: 'Planejamos a experiência e a solução.',
      detail: 'Desenhar o fluxo e validar a proposta antes de construir.',
      image: '/images/process/design.webp',
    },
    {
      index: '03',
      name: 'Build',
      text: 'Desenvolvemos, integramos e validamos.',
      detail: 'Implementar, testar e demonstrar.',
      image: '/images/process/build.webp',
    },
    {
      index: '04',
      name: 'Evolve',
      text: 'Acompanhamos, mantemos e evoluímos a solução.',
      detail: 'Documentação entregue; suporte e evolução acordados em escopo.',
      image: '/images/process/evolve.webp',
    },
  ],
} as const;

/** /studio — posicionamento (definido na Etapa 4) e DS §01 ("Por que estúdio, não agência?"). */
export const studioPositioning = {
  isNot: [
    'Não somos uma agência de marketing digital tradicional.',
    'Não somos uma software house convencional.',
    'Não somos uma empresa SaaS.',
  ],
  is: 'Somos um estúdio independente que conecta criatividade, design, engenharia de software, automação e inteligência artificial para construir soluções digitais sob medida.',
  blend:
    'A identidade de um estúdio criativo, a capacidade técnica de uma software house e a objetividade comercial de uma consultoria de tecnologia.',
} as const;

/** DS §01 — Valores da plataforma de marca ("Curiosidade" saiu do site em 2026-12-01, pedido do usuário). */
/** `text`: rascunho escrito em 2026-12-01 (o DS só lista os nomes) — a WIDOO deve revisar. */
export const values = [
  {
    name: 'Clareza',
    text: 'Falamos simples e mostramos o caminho. Cada decisão tem um porquê que você entende.',
  },
  {
    name: 'Responsabilidade',
    text: 'Assumimos o que prometemos, do primeiro contato à entrega, e cuidamos do que construímos.',
  },
  {
    name: 'Qualidade',
    text: 'Detalhe, desempenho e acabamento não são extras: são o padrão de tudo que sai daqui.',
  },
  {
    name: 'Colaboração',
    text: 'Construímos junto com você, com conversas abertas e decisões compartilhadas.',
  },
  {
    name: 'Evolução contínua',
    text: 'Aprendemos a cada projeto e seguimos melhorando o que entregamos depois do lançamento.',
  },
] as const;

/** DS §02 — Manifesto completo (texto oficial). */
export const manifestoFull = [
  'Acreditamos que tudo começa com uma conexão.',
  'Entre uma ideia e uma possibilidade. Entre criatividade e engenharia. Entre pessoas e tecnologia.',
  'Somos a WIDOO, um estúdio independente que explora, projeta e constrói soluções digitais. Criamos experiências que impressionam, sistemas que funcionam e tecnologias que fazem sentido para pessoas e negócios.',
  'Questionamos o convencional. Exploramos novas possibilidades. Construímos com propósito.',
  'Porque o futuro não acontece sozinho. Ele é construído.',
] as const;
