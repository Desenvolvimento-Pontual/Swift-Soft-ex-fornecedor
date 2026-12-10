import axios from 'utils/axios';

export type ProactiveAlertKey =
  | 'commercial.no_repurchase'
  | 'commercial.stale_negotiation'
  | 'commercial.follow_up_needed'
  | 'commercial.volume_drop'
  | 'churn.risk'
  | 'churn.attention'
  | string;

export type ProactiveAlertSeverity = 'info' | 'warning' | 'critical';

export type ProactiveAlert = {
  key: ProactiveAlertKey;
  message: string;
  severity: ProactiveAlertSeverity;
  detectedAt: string;
  taskId?: string;
  negotiationId?: string;
};

export type NextBestAction = {
  customerId: string;
  headline: string;
  action: string;
  priority: ProactiveAlertSeverity;
  score: number;
  reasons: string[];
  ref?: { type: 'negotiation' | 'task'; id: string };
};

export type OpportunityRankingItem = {
  customerId: string;
  customerName: string;
  score: number;
  churnStatus: string | null;
  recentRevenueBrl: number;
  daysSinceLastPurchase: number | null;
  reasons: string[];
};

export type FollowUpSuggestion = {
  taskId: string;
  customerId: string | null;
  customerName: string | null;
  negotiationId: string | null;
  title: string;
  description: string | null;
  dueDate: string | null;
  daysOverdue: number;
  alertKey: ProactiveAlertKey | null;
  priority: ProactiveAlertSeverity;
};

function unwrap<T>(payload: T | { data?: T }): T {
  if (payload && typeof payload === 'object' && 'data' in payload && (payload as { data?: T }).data !== undefined) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function getCustomerProactiveAlerts(customerId: string): Promise<ProactiveAlert[]> {
  const { data } = await axios.get(`/sales-proactive/customers/${customerId}/alerts`);
  return unwrap(data) ?? [];
}

export async function getOpportunityRanking(limit = 20): Promise<OpportunityRankingItem[]> {
  const { data } = await axios.get('/sales-proactive/opportunities', { params: { limit } });
  return unwrap(data) ?? [];
}

export type FollowUpQuery = {
  /** `true` para visão de gerente (todos os vendedores). */
  all?: boolean;
  limit?: number;
};

export async function getFollowUpSuggestions(params: FollowUpQuery = {}): Promise<FollowUpSuggestion[]> {
  const { data } = await axios.get('/sales-proactive/follow-ups', {
    params: {
      all: params.all ? 1 : undefined,
      limit: params.limit
    }
  });
  return unwrap(data) ?? [];
}

export function severityToColor(s: ProactiveAlertSeverity): 'info' | 'warning' | 'error' {
  return s === 'critical' ? 'error' : s === 'warning' ? 'warning' : 'info';
}
