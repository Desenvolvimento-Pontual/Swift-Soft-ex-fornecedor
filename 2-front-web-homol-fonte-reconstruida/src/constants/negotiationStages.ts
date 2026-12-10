/** 6 etapas do funil de negociações (numeradas). Usado no Kanban e no formulário. */
export const NEGOTIATION_STAGES = [
  { key: 'contato', label: '1 Contato' },
  { key: 'abordagem', label: '2 Abordagem e agendamento de visita' },
  { key: 'levantamento', label: '3 Levantamento de necessidade' },
  { key: 'orcamento', label: '4 Orçamento' },
  { key: 'followup', label: '5 Follow up' },
  { key: 'fechamento', label: '6 Fechamento e entrega' }
] as const;
