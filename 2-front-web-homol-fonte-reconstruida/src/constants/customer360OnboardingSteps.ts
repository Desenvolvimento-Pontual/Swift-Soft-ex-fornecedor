import type { Step } from 'react-joyride';

import { CRM_TOUR_LOCALE } from 'constants/crmOnboardingSteps';

export { CRM_TOUR_LOCALE as CUSTOMER_360_TOUR_LOCALE };

export type Customer360TourStepData = {
  tab?: number;
};

export const customer360TourSteps: Step[] = [
  {
    target: '#profile360-tour-header',
    title: 'Visão 360º do cliente',
    content:
      'Esta página consolida negociações, comunicações, metas e risco de churn em um único lugar. Use o período no canto superior para filtrar indicadores e comparar com o intervalo anterior.',
    placement: 'bottom',
    skipBeacon: true
  },
  {
    target: '#profile360-tour-period',
    title: 'Período de análise',
    content:
      '3, 6 ou 12 meses definem o que entra em receita, volume e churn. A comparação "recente vs anterior" depende desse recorte — troque o período e clique em Reclassificar no card de churn para atualizar.',
    placement: 'bottom'
  },
  {
    target: '#profile360-tour-churn-card',
    title: 'Risco de churn — visão geral',
    content:
      'O motor classifica o cliente em estável, atenção, risco ou "sem dados suficientes". A pontuação usa quatro indicadores: volume de compras, intervalo entre compras, frequência mensal e mix de produtos (SKUs distintos).',
    placement: 'right'
  },
  {
    target: '#profile360-tour-churn-actions',
    title: 'Classificar, detalhes e "sem dados"',
    content:
      'Classificar/Reclassificar dispara a análise assíncrona. Ver detalhes mostra os 4 indicadores (volume, intervalo, frequência, mix) com recente vs período anterior.\n\n"Sem dados suficientes" não é bug: faltam comparações — crie negociações concluídas em datas e produtos diferentes, depois reclassifique.',
    placement: 'right'
  },
  {
    target: '#profile360-tour-kpis',
    title: 'Indicadores comerciais',
    content:
      'Receita, volume e compras concluídas alimentam o indicador de volume do churn. Negociações em aberto mostram pipeline atual — não entram como compra até serem concluídas.',
    placement: 'top'
  },
  {
    target: '#profile360-tour-actions',
    title: 'Enriquecer o histórico',
    content:
      'Use Nova negociação para registrar oportunidades deste cliente. Quanto mais negociações concluídas em datas e produtos diferentes, mais precisa fica a análise de churn.',
    placement: 'bottom'
  },
  {
    target: '#profile360-tour-tabs',
    title: 'Abas do perfil',
    content:
      'Visão geral (resumo), Negociações (tabelas com volume, valor e etapa), Comunicação, Metas e Timeline. A aba Negociações concentra o histórico usado pelo churn.',
    placement: 'bottom',
    data: { tab: 0 }
  },
  {
    target: '#profile360-tour-negotiations',
    title: 'Tabela de negociações',
    content:
      'Em aberto: etapa, volume estimado e dias parados. Concluídas: volume em litros e receita em R$. Esses dados vêm das negociações vinculadas ao cliente — sem histórico diverso, os indicadores de churn permanecem neutros.',
    placement: 'top',
    data: { tab: 1 }
  }
];

/** Passo que exige a aba Negociações. */
export const CUSTOMER_360_TOUR_NEGOTIATIONS_TAB_STEP_INDEX = customer360TourSteps.findIndex(
  (step) => step.target === '#profile360-tour-negotiations'
);
