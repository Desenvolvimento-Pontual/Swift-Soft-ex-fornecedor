import type { Step } from 'react-joyride';

export const CRM_TOUR_LOCALE = {
  back: 'Voltar',
  close: 'Fechar',
  last: 'Concluir',
  next: 'Próximo',
  /** Usado quando showProgress=true (ex.: "Próximo (1 de 3)"). */
  nextWithProgress: 'Próximo ({current} de {total})',
  open: 'Abrir guia',
  skip: 'Pular tour'
};

export function getFunisTourSteps(hasFunnel: boolean): Step[] {
  const steps: Step[] = [
    {
      target: '#crm-tour-funis-header',
      title: 'Funis de vendas',
      content:
        'Bem-vindo ao CRM! O funil organiza as etapas das suas negociações. Sem um funil cadastrado, as demais áreas do CRM ficam bloqueadas.',
      placement: 'bottom',
      skipBeacon: true
    },
    {
      target: '#crm-tour-funis-novo',
      title: 'Criar o primeiro funil',
      content: 'Clique em "Novo funil" para cadastrar nome, equipe e cor. Depois configure as etapas pelo ícone de engrenagem em cada card.',
      placement: 'left'
    }
  ];

  if (hasFunnel) {
    steps.push({
      target: '#crm-tour-funis-lista',
      title: 'Gerenciar funis',
      content:
        'Cada card representa um funil. Use os ícones para editar, configurar etapas ou ver o histórico. Com pelo menos um funil ativo, você pode acessar Negociações.',
      placement: 'top'
    });
  }

  return steps;
}

export const negociacoesTourSteps: Step[] = [
  {
    target: '#crm-tour-negociacoes-header',
    title: 'Negociações',
    content: 'Acompanhe oportunidades por cliente e vendedor. Use as abas para alternar entre lista, kanban por etapas e finalizadas.',
    placement: 'bottom',
    skipBeacon: true
  },
  {
    target: '#crm-tour-negociacoes-tabs',
    title: 'Modos de visualização',
    content:
      'Na aba "Etapas" você arrasta cards entre colunas do funil. Em "Negociações finalizadas" ficam ganhas e canceladas.',
    placement: 'bottom'
  },
  {
    target: '#crm-tour-negociacoes-painel',
    title: 'Cadastrar oportunidades',
    content:
      'Na aba "Negociações", use o botão "Nova negociação" para abrir o formulário. Vincule cliente, funil e etapa para acompanhar no kanban.',
    placement: 'top'
  }
];

export const metasTourSteps: Step[] = [
  {
    target: '#crm-tour-metas-header',
    title: 'Metas CRM',
    content: 'Defina metas de volume, faturamento, margem e outros indicadores que alimentam o dashboard comercial.',
    placement: 'bottom',
    skipBeacon: true
  },
  {
    target: '#crm-tour-metas-filtros',
    title: 'Filtros',
    content: 'Filtre por métrica e status para localizar metas ativas ou inativas no período desejado.',
    placement: 'bottom'
  },
  {
    target: '#crm-tour-metas-nova',
    title: 'Nova meta',
    content: 'Crie metas com escopo global, por produto, região ou segmento e período de vigência.',
    placement: 'left'
  }
];

export const clientesTourSteps: Step[] = [
  {
    target: '#crm-tour-clientes-header',
    title: 'Clientes 360°',
    content: 'Visão consolidada de crédito, compras e situação financeira dos clientes do CRM.',
    placement: 'bottom',
    skipBeacon: true
  },
  {
    target: '#crm-tour-clientes-resumo',
    title: 'Indicadores',
    content: 'Cards de resumo mostram limite de crédito, saldo em aberto e quantidade de clientes na base.',
    placement: 'bottom'
  },
  {
    target: '#crm-tour-clientes-busca',
    title: 'Busca e filtros',
    content: 'Pesquise por nome ou documento e filtre por situação financeira (em dia ou em atraso).',
    placement: 'bottom'
  }
];
