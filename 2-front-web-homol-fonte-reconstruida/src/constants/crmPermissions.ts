/** Regra agregada de gestão comercial (quando atribuída no RBAC). */
export const CRM_MANAGER = 'crm.manager';

/** Leitura de negociações, metas e dashboard CRM (GET /negotiations, /crm-goals, crm-dashboard). */
export const CRM_ORDERS_READ_RULES = [CRM_MANAGER, 'orders.read'] as const;

/** Criação, edição e exclusão de negociações e metas CRM. */
export const CRM_ORDERS_WRITE_RULES = [CRM_MANAGER, 'orders.create'] as const;

/** Funis de vendas. */
export const CRM_FUNNELS_READ_RULES = [CRM_MANAGER, 'funnels.read'] as const;
export const CRM_FUNNELS_CREATE_RULES = [CRM_MANAGER, 'funnels.create'] as const;
export const CRM_FUNNELS_UPDATE_RULES = [CRM_MANAGER, 'funnels.update'] as const;
export const CRM_FUNNELS_DELETE_RULES = [CRM_MANAGER, 'funnels.delete'] as const;

/** Cliente 360 e carteira no contexto CRM. */
export const CRM_CUSTOMERS_READ_RULES = [CRM_MANAGER, 'customers.read'] as const;

/** Etapas de funil. */
export const CRM_STAGES_READ_RULES = [CRM_MANAGER, 'stages.read'] as const;
export const CRM_STAGES_CREATE_RULES = [CRM_MANAGER, 'stages.create'] as const;
export const CRM_STAGES_UPDATE_RULES = [CRM_MANAGER, 'stages.update'] as const;
export const CRM_STAGES_DELETE_RULES = [CRM_MANAGER, 'stages.delete'] as const;

/** Submenu CRM – qualquer permissão do módulo. */
export const CRM_MENU_COLLAPSE_RULES = [
  CRM_MANAGER,
  'orders.read',
  'funnels.read',
  'customers.read'
] as const;

/** Menu Comercial (collapse pai). */
export const COMMERCIAL_MENU_COLLAPSE_RULES = [...CRM_MENU_COLLAPSE_RULES, 'tasks.findAll'] as const;

/** Painel unificado (/dashboard) – atalhos comercial/CRM. */
export const UNIFIED_DASHBOARD_RULES = COMMERCIAL_MENU_COLLAPSE_RULES;

/** Tarefas comerciais – leitura da listagem. */
export const COMMERCIAL_TASKS_READ_RULES = [CRM_MANAGER, 'tasks.findAll'] as const;
