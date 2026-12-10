import axios from 'utils/axios';

export type MarginRealizedTotals = {
  revenueBrl: number;
  taxesBrl: number;
  costBrl: number;
  grossMarginBrl: number;
  netMarginBrl: number | null;
  grossMarginPct: number | null;
  netMarginPct: number | null;
  volumeLiters: number;
  concludedCount: number;
  withCostCount: number;
};

export type MarginRealizedSummary = {
  since: string;
  until: string;
  totals: MarginRealizedTotals;
  previousPeriod: {
    since: string;
    until: string;
    totals: MarginRealizedTotals;
  };
  deltas: {
    revenueBrlPct: number | null;
    grossMarginBrlPct: number | null;
    netMarginBrlPct: number | null;
    volumeLitersPct: number | null;
  };
};

export type MarginRealizedByCustomerRow = {
  customerId: string;
  customerName: string;
  totals: MarginRealizedTotals;
};

export type MarginRealizedByProductRow = {
  productId: string | null;
  productName: string | null;
  category: string | null;
  totals: MarginRealizedTotals;
};

export type MarginRealizedByUfRow = {
  uf: string;
  totals: MarginRealizedTotals;
};

export type MarginRealizedTimeseriesInterval = 'day' | 'week' | 'month';

export type MarginRealizedTimeseriesPoint = {
  bucket: string;
  totals: MarginRealizedTotals;
};

export type MarginRealizedQuery = {
  since?: string;
  until?: string;
};

function unwrap<T>(payload: T | { data?: T }): T {
  if (payload && typeof payload === 'object' && 'data' in payload && (payload as { data?: T }).data !== undefined) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function getMarginRealizedSummary(params: MarginRealizedQuery = {}): Promise<MarginRealizedSummary> {
  const { data } = await axios.get('/margin-realized/summary', { params });
  return unwrap(data);
}

export async function getMarginRealizedByCustomer(
  params: MarginRealizedQuery & { limit?: number } = {}
): Promise<MarginRealizedByCustomerRow[]> {
  const { data } = await axios.get('/margin-realized/by-customer', { params });
  return unwrap(data) ?? [];
}

export async function getMarginRealizedByProduct(params: MarginRealizedQuery = {}): Promise<MarginRealizedByProductRow[]> {
  const { data } = await axios.get('/margin-realized/by-product', { params });
  return unwrap(data) ?? [];
}

export async function getMarginRealizedByUf(params: MarginRealizedQuery = {}): Promise<MarginRealizedByUfRow[]> {
  const { data } = await axios.get('/margin-realized/by-uf', { params });
  return unwrap(data) ?? [];
}

export async function getMarginRealizedTimeseries(
  params: MarginRealizedQuery & { interval?: MarginRealizedTimeseriesInterval } = {}
): Promise<MarginRealizedTimeseriesPoint[]> {
  const { data } = await axios.get('/margin-realized/timeseries', { params });
  return unwrap(data) ?? [];
}
