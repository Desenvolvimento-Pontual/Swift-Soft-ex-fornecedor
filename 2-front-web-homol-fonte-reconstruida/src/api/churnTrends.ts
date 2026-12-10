import axios from 'utils/axios';

export type TransitionDirection = 'improvement' | 'deterioration' | 'neutral';

export type TransitionMatrixCell = {
  from: string;
  to: string;
  count: number;
  direction: TransitionDirection;
};

export type TopMover = {
  customerId: string;
  customerName: string;
  from: string;
  to: string;
  changedAt: string;
  rankDelta: number;
};

export type TransitionsReport = {
  since: string;
  until: string;
  totalCustomersWithTransitions: number;
  totalTransitions: number;
  matrix: TransitionMatrixCell[];
  summary: {
    deteriorations: number;
    improvements: number;
    neutralChanges: number;
  };
  topMovers: {
    worsened: TopMover[];
    improved: TopMover[];
  };
};

export type RetentionCohortBucket = {
  monthOffset: number;
  stableCount: number;
  attentionCount: number;
  riskCount: number;
  insufficientDataCount: number;
  stablePct: number | null;
};

export type RetentionCohort = {
  cohortMonth: string;
  totalCustomers: number;
  buckets: RetentionCohortBucket[];
};

export type RetentionCohortsReport = {
  generatedAt: string;
  windowMonths: number;
  cohorts: RetentionCohort[];
};

export type ChurnHistoryItem = {
  id: number;
  executionId?: string;
  status: string;
  statusLabel: string;
  score: number | null;
  executedAt?: string;
  executionFinishedAt?: string | null;
  executionStatus: string;
  changedFrom: string | null;
  reasons: unknown;
  indicators?: Array<{ indicator: string; metric: number | null; state: string; rawData: unknown }>;
};

export type ChurnHistoryResponse = {
  customerId: string;
  summary: {
    total: number;
    firstClassifiedAt: string | null;
    firstStatus: string | null;
    lastClassifiedAt: string | null;
    lastStatus: string | null;
    transitionsCount: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  data: ChurnHistoryItem[];
};

export async function getChurnTransitions(params: { since?: string; until?: string } = {}): Promise<TransitionsReport> {
  const { data } = await axios.get('/churn/transitions', { params });
  return (data?.data ?? data) as TransitionsReport;
}

export async function getRetentionCohorts(windowMonths = 6): Promise<RetentionCohortsReport> {
  const { data } = await axios.get('/churn/retention-cohorts', { params: { windowMonths } });
  return (data?.data ?? data) as RetentionCohortsReport;
}

function isChurnHistoryResponse(payload: unknown): payload is ChurnHistoryResponse {
  return (
    !!payload &&
    typeof payload === 'object' &&
    'customerId' in payload &&
    'summary' in payload &&
    Array.isArray((payload as ChurnHistoryResponse).data)
  );
}

/** Desembrulha resposta sem confundir o campo `data` (itens) com envelope `{ data: report }`. */
function unwrapChurnHistoryResponse(payload: unknown): ChurnHistoryResponse {
  if (isChurnHistoryResponse(payload)) {
    return payload;
  }
  if (payload && typeof payload === 'object' && 'data' in payload) {
    const inner = (payload as { data?: unknown }).data;
    if (isChurnHistoryResponse(inner)) {
      return inner;
    }
  }
  return {
    customerId: '',
    summary: {
      total: 0,
      firstClassifiedAt: null,
      firstStatus: null,
      lastClassifiedAt: null,
      lastStatus: null,
      transitionsCount: 0
    },
    pagination: {
      page: 1,
      limit: 30,
      total: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: false
    },
    data: []
  };
}

export async function getCustomerChurnHistory(
  customerId: string,
  params: { page?: number; limit?: number; withIndicators?: boolean } = {}
): Promise<ChurnHistoryResponse> {
  const { data } = await axios.get(`/churn/customer/${customerId}/history`, {
    params: {
      page: params.page,
      limit: params.limit,
      withIndicators: params.withIndicators ? 1 : undefined
    }
  });
  return unwrapChurnHistoryResponse(data);
}
