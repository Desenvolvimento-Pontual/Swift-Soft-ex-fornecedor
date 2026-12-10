import axios from 'utils/axios';
import type { TaskType } from 'api/tasks';
import type { CrmGoal } from 'api/crmGoals';
import type { ChurnIndicatorsMap } from 'utils/churnIndicators';
import type { NextBestAction, ProactiveAlert } from 'api/salesProactive';

export type Profile360PeriodPreset = '3m' | '6m' | '12m';

export type Profile360Query = {
  since?: string;
  compareWith?: 'previous';
};

export type NegotiationStatusTotals = {
  count: number;
  revenueBrl: number;
  volumeLiters: number;
  estimatedRevenueBrl?: number;
};

export type Profile360Deltas = {
  revenueBrlPct: number | null;
  volumeLitersPct: number | null;
  concludedCountPct: number | null;
  openRevenueBrlPct: number | null;
};

export type Profile360NegotiationItem = {
  id: string;
  title?: string;
  status?: string;
  stageId?: string;
  stageName?: string;
  stageColor?: string;
  estimatedRevenueBrl?: number | null;
  volumeLiters?: number | null;
  revenueBrl?: number | null;
  updatedAt?: string;
  createdAt?: string;
  concludedAt?: string;
  daysStale?: number;
  payload?: Record<string, unknown>;
};

export type Profile360Communication = {
  id: string;
  type: TaskType;
  title?: string;
  description?: string | null;
  status?: string;
  scheduledDate?: string | null;
  endDate?: string | null;
  ownerId?: string | null;
  ownerName?: string | null;
};

export type Profile360TimelineKind =
  | 'negotiation_created'
  | 'negotiation_concluded'
  | 'negotiation_cancelled'
  | 'communication'
  | 'churn_status'
  | 'customer_updated';

export type Profile360TimelineEvent = {
  id?: string;
  kind: Profile360TimelineKind;
  occurredAt: string;
  summary: string;
  details?: Record<string, unknown> | string | null;
};

export type Profile360ChurnRisk = {
  status: string;
  statusLabel?: string;
  score: number | null;
  calculatedAt?: string | null;
  ruleVersion?: number | null;
  /** Indicadores volume / interval / frequency / mix. */
  indicators?: ChurnIndicatorsMap;
  /** Legado: mapa de indicadores ou lista de strings. */
  reasons?: string[] | ChurnIndicatorsMap | Record<string, unknown>;
};

export type Profile360Customer = {
  id: string;
  displayName?: string;
  kind?: 'PERSON' | 'COMPANY';
  isActive?: boolean;
  segment?: string | null;
  createdAt?: string;
  company?: {
    cnpj?: string;
    tradeName?: string;
    legalName?: string;
  } | null;
  person?: {
    cpf?: string;
    fullName?: string;
  } | null;
  primaryAddress?: {
    city?: string;
    state?: string;
    street?: string;
    number?: string;
  } | null;
  owner?: {
    id?: string;
    name?: string;
    fullName?: string;
  } | null;
};

export type Profile360Response = {
  since: string;
  until: string;
  customer: Profile360Customer;
  churnRisk: Profile360ChurnRisk | null;
  /** Alertas proativos calculados pelo backend (tasks de alerta + churn). */
  alerts: ProactiveAlert[];
  nextBestAction: NextBestAction | null;
  previousPeriod?: {
    since: string;
    until: string;
    totals: Profile360NegotiationsTotals;
  };
  deltas?: Profile360Deltas;
  negotiations: {
    totals: Profile360NegotiationsTotals;
    open: Profile360NegotiationItem[];
    recentConcluded: Profile360NegotiationItem[];
    cancelled?: Profile360NegotiationItem[];
  };
  communications: Profile360Communication[];
  goals: CrmGoal[];
  timeline: Profile360TimelineEvent[];
};

export type Profile360NegotiationsTotals = {
  concluded: NegotiationStatusTotals;
  open: NegotiationStatusTotals;
  cancelled: NegotiationStatusTotals;
};

export type LogCustomerCommunicationPayload = {
  type: TaskType;
  title: string;
  description?: string;
  scheduledDate?: string;
  endDate?: string;
};

function unwrapProfile360<T>(payload: T): T {
  if (!payload || typeof payload !== 'object') return payload;
  const record = payload as Record<string, unknown>;
  if (record.data && typeof record.data === 'object') {
    return record.data as T;
  }
  if ('customer' in record && 'negotiations' in record) {
    return payload;
  }
  return payload;
}

export function periodPresetToSince(preset: Profile360PeriodPreset): string | undefined {
  const now = new Date();
  const months = preset === '3m' ? 3 : preset === '6m' ? 6 : 12;
  const d = new Date(now.getFullYear(), now.getMonth() - months, now.getDate());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function getCustomerProfile360(
  customerId: string,
  params?: Profile360Query
): Promise<Profile360Response> {
  const { data } = await axios.get<Profile360Response | { data?: Profile360Response }>(
    `/customers/${customerId}/profile-360`,
    {
      params: {
        since: params?.since,
        compareWith: params?.compareWith
      }
    }
  );
  return unwrapProfile360(data) as Profile360Response;
}

export async function logCustomerCommunication(
  customerId: string,
  payload: LogCustomerCommunicationPayload
): Promise<{ id: string }> {
  const { data } = await axios.post<{ id: string } | { data?: { id: string }; message?: string }>(
    `/customers/${customerId}/communications`,
    payload
  );
  const record = data as Record<string, unknown>;
  if (record.id && typeof record.id === 'string') return { id: record.id };
  const nested = record.data as { id?: string } | undefined;
  return { id: nested?.id ?? '' };
}
