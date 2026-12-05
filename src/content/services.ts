import { site } from '@/config/site';

/**
 * Serviços — detalhe da oferta comercial (Serviços na Home e /expertise).
 * Nomes, índices, descrições curtas e o resumo da Home (`teaser`) vêm de `site.services`
 * (fonte única); aqui entram o aprofundamento da página /expertise e o objeto WIDOO associado.
 * Fonte: WIDOO/README.md §01 (oferta comercial) e §07 (objetos); textos da reestruturação de
 * 2026-11-30. Sem promessas de economia, vendas ou desempenho (DS §01).
 */

export type ServiceName = (typeof site.services)[number]['name'];
export type ServiceObjectId = 'experience' | 'structure' | 'flow' | 'intelligence';

type ServiceDetail = {
  /** Identificador estável (âncora em /expertise, data-service, cena 3D). */
  id: 'web' | 'digital-products' | 'automation' | 'intelligence';
  /** Título comercial (pt-BR) do capítulo em /expertise. */
  title: string;
  explanation: string;
  /** Problemas que a categoria resolve. */
  problems: string[];
  /** Exemplos de serviços. */
  offerings: string[];
  /** Para quem / onde se aplica. */
  applications: string[];
  object: { id: ServiceObjectId; code: string; name: string; material: string };
};

const details: Record<ServiceName, ServiceDetail> = {
  'Web & Experience': {
    id: 'web',
    title: 'Sites e experiências digitais.',
    explanation:
      'Seu site costuma ser o primeiro contato de um cliente com o seu negócio. Projetamos e desenvolvemos sites e experiências que explicam com clareza o que você faz, transmitem confiança e levam o visitante até o próximo passo — um contato, uma compra, uma conversa.',
    problems: [
      'Site desatualizado que não representa mais o negócio',
      'Visitantes que não entendem o que você oferece',
      'Falta de um canal digital para gerar contatos ou vendas',
      'Lançamento de produto ou campanha sem uma página dedicada',
    ],
    offerings: [
      'Sites institucionais',
      'Landing pages',
      'E-commerce',
      'Portfólios digitais',
      'Redesign de websites',
      'Experiências web interativas',
    ],
    applications: [
      'Empresas que precisam renovar sua presença digital',
      'Lançamentos, campanhas e captação de contatos',
      'Marcas que vendem pela imagem e pela experiência',
    ],
    object: { id: 'experience', code: 'O05', name: 'The Experience', material: 'Vidro · camadas' },
  },
  'Digital Products': {
    id: 'digital-products',
    title: 'Sistemas e produtos digitais.',
    explanation:
      'Planilhas, mensagens e ferramentas desconectadas funcionam até certo ponto. Desenvolvemos sistemas sob medida que centralizam a operação e os dados do seu negócio — ou que transformam uma ideia em um novo serviço digital para os seus clientes.',
    problems: [
      'Informações espalhadas em planilhas e ferramentas diferentes',
      'Processos internos que dependem de controles manuais',
      'Softwares prontos que não se adaptam à sua operação',
      'Uma ideia de produto digital que ainda não saiu do papel',
    ],
    offerings: [
      'Sistemas personalizados',
      'Plataformas digitais',
      'Aplicações web e mobile',
      'Dashboards e painéis',
      'CRMs e ferramentas de gestão',
      'Portais e áreas de membros',
    ],
    applications: [
      'Gestão de clientes, pedidos, estoque ou atendimento',
      'Painéis para acompanhar indicadores da operação',
      'Novos produtos digitais e áreas exclusivas para clientes',
    ],
    object: {
      id: 'structure',
      code: 'O02',
      name: 'The Structure',
      material: 'Alumínio escovado · esmalte Navy',
    },
  },
  Automation: {
    id: 'automation',
    title: 'Automação e integrações.',
    explanation:
      'Boa parte do tempo de uma equipe vai para tarefas repetitivas: copiar dados entre sistemas, montar relatórios, responder às mesmas solicitações. Identificamos os processos que fazem sentido automatizar e conectamos as ferramentas que você já usa, para que a equipe se concentre no que importa.',
    problems: [
      'Dados digitados mais de uma vez em sistemas diferentes',
      'Relatórios e documentos montados manualmente',
      'Solicitações que se perdem entre e-mail, WhatsApp e planilhas',
      'Ferramentas que não conversam entre si',
    ],
    offerings: [
      'Automação de processos',
      'Integração entre sistemas',
      'Automação administrativa e comercial',
      'Automação de documentos e relatórios',
      'Integrações com WhatsApp e e-mail',
      'Automação de tarefas repetitivas',
    ],
    applications: [
      'Rotinas administrativas, financeiras e comerciais',
      'Atendimento e acompanhamento de clientes',
      'Geração e envio de documentos e relatórios',
    ],
    object: { id: 'flow', code: 'O04', name: 'The Flow', material: 'Metal · trajetórias' },
  },
  Intelligence: {
    id: 'intelligence',
    title: 'Inteligência artificial.',
    explanation:
      'A inteligência artificial é útil quando resolve um problema concreto. Desenvolvemos agentes, assistentes e soluções de IA conectados aos dados e processos do seu negócio — para atender clientes, encontrar informações e apoiar decisões do dia a dia.',
    problems: [
      'Equipe sobrecarregada com perguntas repetidas',
      'Conhecimento do negócio espalhado em documentos e conversas',
      'Atendimento que não acompanha o volume de solicitações',
      'Interesse em IA sem saber por onde começar',
    ],
    offerings: [
      'Agentes de IA',
      'Chatbots inteligentes',
      'Assistentes personalizados',
      'Inteligência aplicada ao atendimento',
      'Bases de conhecimento inteligentes',
      'Integração de IA a sistemas e processos',
    ],
    applications: [
      'Atendimento ao cliente e suporte interno',
      'Consulta e resumo de documentos e políticas',
      'Assistentes integrados aos sistemas que a equipe já usa',
    ],
    object: {
      id: 'intelligence',
      code: 'O03',
      name: 'The Intelligence',
      material: 'Rede de nodos · prata',
    },
  },
};

export const services = site.services.map((s) => ({ ...s, ...details[s.name] }));
export type Service = (typeof services)[number];

/** /expertise — introdução. */
export const expertiseIntro =
  'Cada projeto da WIDOO é desenvolvido sob medida. Combinamos design, desenvolvimento, automação e inteligência artificial de acordo com o que o seu negócio precisa — em uma única solução ou em várias que trabalham juntas.';
