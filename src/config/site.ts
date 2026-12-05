/**
 * Conteúdo institucional base — fonte: WIDOO/README.md §02 e §11.
 * Itens com `available: false` são rotas planejadas que ainda não existem:
 * não devem ser renderizados como links.
 */
export type NavItem = {
  label: string;
  href: string;
  available: boolean;
};

export const site = {
  name: 'WIDOO',
  category: 'Independent Technology Studio',
  tagline: 'Creativity meets engineering.',
  concept: 'Everything is connected.',
  /** Hero e metadados — proposta de valor (reestruturação de 2026-11-30). */
  headline: 'Tecnologia sob medida para o seu negócio.',
  description:
    'Desenvolvemos sites, sistemas, automações e soluções de inteligência artificial que conectam tecnologia às necessidades reais do seu negócio.',
  locale: 'pt-BR',
  cta: {
    primary: { label: 'Iniciar um projeto', href: '/contact', available: true },
    secondary: { label: 'Conhecer serviços', href: '/expertise', available: true },
  },
  /**
   * Navegação principal (reestruturação de 2026-11-30): só as páginas de aprofundamento.
   * O logotipo leva à Home e o CTA "Iniciar um projeto" fica à parte, no Header.
   * Rotas em inglês mantidas (decisão da usuária): Serviços = /expertise, Sobre = /studio.
   */
  nav: [
    { label: 'Serviços', href: '/expertise', available: true },
    // "Projetos" (/work) voltou ao menu em 2026-12-02 com o primeiro case real (Double A Challenge).
    { label: 'Projetos', href: '/work', available: true },
    // "Sobre" virou "Why WIDOO" em 2026-12-01 (pedido do usuário); a rota segue /studio.
    { label: 'Why WIDOO', href: '/studio', available: true },
    // Widoo.AI (2026-12-01): chat com IA integrada no futuro; por ora a página e o teclado.
    { label: 'Widoo.AI', href: '/ai', available: true },
  ] satisfies NavItem[],
  /** Navegação secundária: fora da navbar, listada no Footer. */
  more: [{ label: 'Labs', href: '/labs', available: true }] satisfies NavItem[],
  legal: {
    privacy: { label: 'Privacidade', href: '/privacy', available: true },
  },
  /**
   * Oferta comercial — DS §01, nomes revistos em 2026-11-30. Nome em inglês (identidade),
   * descrição e `teaser` em português (comunicação). `teaser`: resumo da Home.
   */
  services: [
    {
      index: '01',
      name: 'Web & Experience',
      description: 'Sites e experiências digitais',
      teaser:
        'Criamos sites, landing pages e experiências digitais que fortalecem marcas, comunicam ofertas e conectam negócios aos seus clientes.',
    },
    {
      index: '02',
      name: 'Digital Products',
      description: 'Sistemas e produtos digitais',
      teaser:
        'Desenvolvemos sistemas, plataformas e ferramentas personalizadas para organizar, operar e expandir negócios.',
    },
    {
      index: '03',
      name: 'Automation',
      description: 'Automação e integrações',
      teaser:
        'Conectamos ferramentas e automatizamos processos para reduzir tarefas manuais, retrabalho e complexidade operacional.',
    },
    {
      index: '04',
      name: 'Intelligence',
      description: 'Inteligência artificial',
      teaser:
        'Desenvolvemos agentes, assistentes e soluções inteligentes aplicadas às necessidades reais de cada negócio.',
    },
  ],
  /** Contatos reais ainda não definidos — não inventar (DS §16). */
  contact: {
    email: null as string | null,
    socials: [] as { label: string; href: string }[],
  },
} as const;
