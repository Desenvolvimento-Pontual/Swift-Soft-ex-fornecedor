import axios from 'utils/axios';
import type { CrmGoalDirection, CrmGoalMetricKey, CrmGoalScopeType } from './negotiations';

export type CrmGoal = {
  id: string;
  name: string;
  metricKey: CrmGoalMetricKey;
  scopeType: CrmGoalScopeType;
  scopeRef: string | null;
  periodStart: string;
  periodEnd: string;
  targetValue: number;
  direction: CrmGoalDirection;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
};

export type ListCrmGoalsParams = {
  page?: number;
  limit?: number;
  metricKey?: CrmGoalMetricKey | '';
  isActive?: boolean | '';
};

export type CreateCrmGoalPayload = {
  name: string;
  metricKey: CrmGoalMetricKey;
  scopeType?: CrmGoalScopeType;
  scopeRef?: string | null;
  periodStart: string;
  periodEnd: string;
  targetValue: number;
  direction?: CrmGoalDirection;
  isActive?: boolean;
};

export type UpdateCrmGoalPayload = {
  changes: Partial<CreateCrmGoalPayload>;
  reason: string;
};

export type CrmGoalHistoryItem = {
  id: string;
  action?: string;
  reason?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  at?: string;
  createdAt?: string;
  changes?: unknown;
  [key: string]: unknown;
};

export type CrmGoalsListResult = {
  message: string;
  data: CrmGoal[];
  pagination: { page: number; limit: number; total: number };
};

function normalizeList(data: any, page: number, limit: number): CrmGoalsListResult {
  const rows = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
  return {
    message: data?.message ?? '',
    data: rows,
    pagination: {
      page: data?.pagination?.page ?? page,
      limit: data?.pagination?.limit ?? limit,
      total: data?.pagination?.total ?? data?.total ?? rows.length
    }
  };
}

export async function listCrmGoals(params?: ListCrmGoalsParams): Promise<CrmGoalsListResult> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const { data } = await axios.get('/crm-goals', {
    params: {
      page,
      limit,
      metricKey: params?.metricKey || undefined,
      isActive: params?.isActive === '' ? undefined : params?.isActive
    }
  });
  return normalizeList(data, page, limit);
}

export async function createCrmGoal(payload: CreateCrmGoalPayload): Promise<CrmGoal> {
  const { data } = await axios.post('/crm-goals', payload);
  return ((data as any)?.data ?? data) as CrmGoal;
}

export async function updateCrmGoal(id: string, payload: UpdateCrmGoalPayload): Promise<CrmGoal> {
  const { data } = await axios.patch(`/crm-goals/${id}`, payload);
  return ((data as any)?.data ?? data) as CrmGoal;
}

export async function deleteCrmGoal(id: string, reason: string): Promise<void> {
  await axios.delete(`/crm-goals/${id}`, { data: { reason } });
}

export async function getCrmGoalHistory(id: string, params?: { page?: number; limit?: number }) {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const { data } = await axios.get(`/crm-goals/${id}/history`, { params: { page, limit } });
  const rows = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
  return {
    message: data?.message ?? '',
    data: rows as CrmGoalHistoryItem[],
    pagination: {
      page: data?.pagination?.page ?? page,
      limit: data?.pagination?.limit ?? limit,
      total: data?.pagination?.total ?? data?.total ?? rows.length
    }
  };
}
