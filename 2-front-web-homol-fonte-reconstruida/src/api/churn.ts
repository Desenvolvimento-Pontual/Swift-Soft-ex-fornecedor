import api from 'utils/axios';
import type { AsyncStartedResponse, ChurnClassifiedEvent } from 'types/realtimeEvents';
import { parseChurnIndicators, type ChurnIndicatorsMap } from 'utils/churnIndicators';

export type ChurnStatusFilter = 'risco' | 'atencao' | 'estabilidade' | 'sem_dados_suficientes';
export type ChurnDashboardStatus = 'estabilidade' | 'atenção' | 'risco' | 'sem dados suficientes';
export type ChurnIndicatorState = 'ok' | 'atenção' | 'crítico' | 'neutro';

export type ChurnDashboardQuery = {
  status?: ChurnStatusFilter;
  page?: number;
  limit?: number;
};

export type ChurnIndicator = {
  metric: number | null;
  state: ChurnIndicatorState;
  label?: string;
  stateLabel?: string;
  rawData?: {
    recent?: number | null;
    previous?: number | null;
  };
};

export type ChurnDashboardItem = {
  customerId: string;
  customerName: string | null;
  status: ChurnDashboardStatus;
  statusLabel?: string;
  score: number | null;
  indicators: {
    volume: ChurnIndicator;
    frequency: ChurnIndicator;
    interval: ChurnIndicator;
    mix: ChurnIndicator;
  };
  calculatedAt: string;
  ruleVersion: number;
  updatedAt: string;
};

export type ChurnDashboardResponse = {
  summary: {
    total: number;
    risco: number;
    atencao: number;
    estabilidade: number;
    semDadosSuficientes: number;
  };
  data: ChurnDashboardItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type CustomerChurnResponse = {
  customerId: string;
  status: string;
  statusLabel?: string;
  score: number | null;
  indicators: {
    volume: ChurnIndicator;
    frequency: ChurnIndicator;
    interval: ChurnIndicator;
    mix: ChurnIndicator;
  };
  calculatedAt: string;
  ruleVersion: number | null;
};

export async function getChurnDashboard(params: ChurnDashboardQuery = {}): Promise<ChurnDashboardResponse> {
  const { data } = await api.get<ChurnDashboardResponse>('/churn/dashboard', {
    params: {
      status: params.status,
      page: params.page ?? 1,
      limit: params.limit ?? 50
    }
  });

  return data;
}

export async function getCustomerChurn(customerId: string): Promise<CustomerChurnResponse> {
  const { data } = await api.get<CustomerChurnResponse>(`/churn/customer/${customerId}`);
  return data;
}

function normalizeAsyncStarted(payload: unknown, customerId?: string): AsyncStartedResponse {
  const record = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  if (record.status === 'started') {
    return {
      status: 'started',
      customerId: (record.customerId as string) || customerId,
      executionId: record.executionId as string | undefined
    };
  }
  return { status: 'started', customerId, executionId: record.executionId as string | undefined };
}

/** Classificação assíncrona de um cliente (HTTP 202 + WS `churn:classified`). */
export async function classifyCustomerChurn(customerId: string): Promise<AsyncStartedResponse> {
  const { data, status } = await api.post(`/churn/customer/${customerId}/classify`);
  if (status === 202 || (data as AsyncStartedResponse)?.status === 'started') {
    return normalizeAsyncStarted(data, customerId);
  }
  return normalizeAsyncStarted(data, customerId);
}

/** Batch global assíncrono (HTTP 202 + WS `churn:batch-finished`). */
export async function runChurnBatch(): Promise<AsyncStartedResponse> {
  const { data, status } = await api.post('/churn/run');
  if (status === 202 || (data as AsyncStartedResponse)?.status === 'started') {
    return normalizeAsyncStarted(data);
  }
  return normalizeAsyncStarted(data);
}

export const runChurnProcessing = runChurnBatch;

export function churnClassifiedToProfileRisk(event: ChurnClassifiedEvent) {
  const indicators = parseChurnIndicators({ reasons: event.reasons });
  const hasIndicators = Object.keys(indicators).length > 0;

  return {
    status: event.status,
    statusLabel: event.statusLabel,
    score: event.score,
    calculatedAt: event.calculatedAt,
    ruleVersion: event.ruleVersion ?? undefined,
    indicators: hasIndicators ? indicators : undefined,
    reasons: hasIndicators ? (indicators as ChurnIndicatorsMap) : event.reasons
  };
}
