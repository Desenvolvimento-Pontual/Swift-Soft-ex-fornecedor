import type { Step } from 'react-joyride';

import { CRM_TOUR_LOCALE } from 'constants/crmOnboardingSteps';

export { CRM_TOUR_LOCALE as NEGOTIATION_FORM_TOUR_LOCALE };

export type NegotiationFormTourStepData = {
  formStep?: 0 | 1 | 2 | 3;
};

export const negotiationFormTourSteps: Step[] = [
  {
    target: '#negotiation-tour-welcome',
    title: 'Nova negociação',
    content:
      'Este assistente percorre as 4 etapas do cadastro e o Motor de margem dinâmica. Use para entender impostos automáticos, snapshot de mercado e o que cada número representa.',
    placement: 'bottom',
    skipBeacon: true
  },
  {
    target: '#negotiation-tour-stepper',
    title: 'Fluxo em 4 etapas',
    content:
      '1) Cliente — 2) Funil e etapa no kanban — 3) Responsável/vendedor — 4) Detalhes comerciais e simulação de margem. Avance com o botão "Próximo" ao final de cada etapa.',
    placement: 'bottom',
    data: { formStep: 0 }
  },
  {
    target: '#negotiation-tour-market-snapshot',
    title: 'Snapshot de mercado (início)',
    content:
      'Ao criar a negociação, capturamos Brent, USD/BRL e outros ativos do Investing.com (mesma fonte dos Indicadores de Mercado). Esse registro fica salvo para comparar depois com o fechamento.',
    placement: 'bottom',
    data: { formStep: 0 }
  },
  {
    target: '#negotiation-tour-card-0',
    title: 'Etapa 1 — Cliente',
    content:
      'Selecione um cliente existente ou cadastre um novo. O cliente define contexto comercial; a UF do endereço principal pode alimentar o ICMS no simulador (padrão da operação: PR).',
    placement: 'top',
    data: { formStep: 0 }
  },
  {
    target: '#negotiation-tour-card-1',
    title: 'Etapa 2 — Funil e etapa',
    content:
      'Selecione o funil de vendas e a etapa (coluna do kanban). Ambos são obrigatórios para posicionar a negociação no quadro.',
    placement: 'top',
    data: { formStep: 1 }
  },
  {
    target: '#negotiation-tour-card-2',
    title: 'Etapa 3 — Responsável',
    content: 'Indique o vendedor ou responsável pela oportunidade. Esse nome aparece nos relatórios e no dashboard de vendedores.',
    placement: 'top',
    data: { formStep: 2 }
  },
  {
    target: '#negotiation-tour-card-3',
    title: 'Etapa 4 — Dados comerciais',
    content:
      'Informe produto (com categoria fiscal, ex.: DIESEL_S10, DIESEL_S500 ou GASOLINA), volume em litros e preço por litro. O valor total é calculado automaticamente.',
    placement: 'top',
    data: { formStep: 3 }
  },
  {
    target: '#negotiation-tour-margin',
    title: 'Motor de margem dinâmica',
    content:
      'Simula margem de contribuição com impostos e custos. Não substitui a nota fiscal — serve para avaliar viabilidade antes de fechar o negócio.',
    placement: 'top',
    data: { formStep: 3 }
  },
  {
    target: '#negotiation-tour-margin-taxes',
    title: 'ICMS, PIS e COFINS automáticos',
    content:
      'Usamos tabela local (CONFAZ + Receita). PIS/COFINS no diesel/gasolina: monofásico em R$/L (igual em todo o Brasil). ICMS: varia por UF × categoria do produto. Confirme alíquotas com o contador em operações reais.',
    placement: 'top',
    data: { formStep: 3 }
  },
  {
    target: '#negotiation-tour-margin-costs',
    title: 'Custo de reposição (o que importa)',
    content:
      'Preencha com o valor da NF de compra (diesel hoje costuma ficar entre R$ 4,50 e R$ 5,20/L). Some refino, frete, PIS/COFINS monofásico e ICMS no preço final — o Brent sozinho não cobre isso.',
    placement: 'top',
    data: { formStep: 3 }
  },
  {
    target: '#negotiation-tour-margin-brent',
    title: 'Custo Brent derivado (termômetro)',
    content:
      'Fórmula: (Brent USD/barril ÷ 159 L) × USD/BRL — dados Investing.com. Ex.: R$ 3,37/L é só petróleo bruto; na distribuidora entram refino (+R$ 0,40–0,60/L), frete (+R$ 0,15–0,25/L) e tributos. Use como referência de mercado, não como custo de reposição.',
    placement: 'top',
    data: { formStep: 3 }
  },
  {
    target: '#negotiation-tour-margin-results',
    title: 'Resultado da simulação',
    content:
      'Margem %, preço breakeven, preço para atingir a meta e cenários de viabilidade. As fontes das alíquotas (taxSources) mostram de onde veio cada percentual na simulação.',
    placement: 'top',
    data: { formStep: 3 }
  }
];

/** Índice do passo "Etapa 1 — Cliente" (exige cliente selecionado para avançar). */
export const NEGOTIATION_TOUR_CUSTOMER_STEP_INDEX = negotiationFormTourSteps.findIndex(
  (step) => step.target === '#negotiation-tour-card-0'
);

/** Índice do passo "Etapa 2 — Funil e etapa". */
export const NEGOTIATION_TOUR_FUNNEL_STEP_INDEX = negotiationFormTourSteps.findIndex(
  (step) => step.target === '#negotiation-tour-card-1'
);

/** Índice do passo "Etapa 3 — Responsável". */
export const NEGOTIATION_TOUR_OWNER_STEP_INDEX = negotiationFormTourSteps.findIndex(
  (step) => step.target === '#negotiation-tour-card-2'
);

/** Modal de cadastro de cliente (spotlight ampliado durante o tour). */
export const NEGOTIATION_TOUR_CREATE_CLIENT_TARGET = '#negotiation-tour-create-client';
