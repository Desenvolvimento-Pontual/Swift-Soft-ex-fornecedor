import type { ChipProps } from '@mui/material/Chip';

export type ChurnIndicatorKey = 'volume' | 'interval' | 'frequency' | 'mix';

export const CHURN_INDICATOR_ORDER: ChurnIndicatorKey[] = ['volume', 'interval', 'frequency', 'mix'];

export type ChurnIndicatorReason = {
  metric?: number | null;
  state?: string;
  stateLabel?: string;
  label?: string;
  rawData?: Record<string, unknown> & { reason?: string };
};

export type ChurnIndicatorsMap = Partial<Record<ChurnIndicatorKey, ChurnIndicatorReason>>;

export type ChurnIndicatorStateKey = 'ok' | 'atenção' | 'crítico' | 'neutro';

export const INDICATOR_META: Record<
  ChurnIndicatorKey,
  { icon: string; label: string; subtitle: string }
> = {
  volume: { icon: '📦', label: 'Volume de compras', subtitle: 'Variação do volume vendido nos últimos meses' },
  interval: { icon: '⏱', label: 'Intervalo entre compras', subtitle: 'Dias desde a última compra' },
  frequency: { icon: '🔁', label: 'Frequência', subtitle: 'Número de compras por mês' },
  mix: { icon: '🧩', label: 'Mix de produtos', subtitle: 'Diversidade de SKUs comprados' }
};

export const STATE_META: Record<
  ChurnIndicatorStateKey,
  { label: string; dot: string; chipColor: ChipProps['color'] }
> = {
  ok: { label: 'Estável', dot: '🟢', chipColor: 'success' },
  'atenção': { label: 'Atenção', dot: '🟡', chipColor: 'warning' },
  'crítico': { label: 'Crítico', dot: '🔴', chipColor: 'error' },
  neutro: { label: 'Sem dados', dot: '⚪', chipColor: 'default' }
};

const INSUFFICIENT_DATA_MESSAGE =
  'Cliente sem negociações concluídas no período analisado. Não há dados suficientes para calcular o risco. Registre uma venda para liberar a análise.';

function isIndicatorsMap(value: unknown): value is ChurnIndicatorsMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return CHURN_INDICATOR_ORDER.some((key) => key in (value as object));
}

export function normalizeIndicatorState(state?: string | null): ChurnIndicatorStateKey {
  const s = (state || 'neutro')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '');

  if (s === 'ok') return 'ok';
  if (s.includes('atenc')) return 'atenção';
  if (s.includes('critico')) return 'crítico';
  return 'neutro';
}

export function isInsufficientChurnStatus(status?: string | null): boolean {
  const s = (status || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
  return s.includes('sem_dados') || s.includes('sem dados') || s.includes('insufficient');
}

export function parseChurnIndicators(source?: {
  indicators?: ChurnIndicatorsMap;
  reasons?: unknown;
} | null): ChurnIndicatorsMap {
  if (!source) return {};
  if (source.indicators && isIndicatorsMap(source.indicators)) {
    return source.indicators;
  }
  if (isIndicatorsMap(source.reasons)) {
    return source.reasons;
  }
  return {};
}

export function allIndicatorsNeutral(indicators: ChurnIndicatorsMap): boolean {
  const rows = CHURN_INDICATOR_ORDER.map((key) => indicators[key]).filter(Boolean);
  if (!rows.length) return true;
  return rows.every((row) => {
    const state = normalizeIndicatorState(row?.state);
    return state === 'neutro' || row?.metric == null;
  });
}

export function getChurnInsightMessage(status?: string | null, indicators?: ChurnIndicatorsMap): string | null {
  if (isInsufficientChurnStatus(status) || allIndicatorsNeutral(indicators ?? {})) {
    return INSUFFICIENT_DATA_MESSAGE;
  }
  return null;
}

export function formatChurnMetric(key: ChurnIndicatorKey, metric: number | null | undefined): string | null {
  if (metric == null || !Number.isFinite(metric)) return null;

  switch (key) {
    case 'volume':
      return `${metric > 0 ? '+' : ''}${metric.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% vs período anterior`;
    case 'interval':
      return `${Math.round(metric)} dias`;
    case 'frequency':
      return `${metric.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} compras/mês`;
    case 'mix':
      return `${Math.round(metric)} produtos distintos`;
    default:
      return String(metric);
  }
}

export function getIndicatorDisplay(
  key: ChurnIndicatorKey,
  row?: ChurnIndicatorReason
): {
  meta: (typeof INDICATOR_META)[ChurnIndicatorKey];
  state: ChurnIndicatorStateKey;
  stateMeta: (typeof STATE_META)[ChurnIndicatorStateKey];
  metricLabel: string | null;
} {
  const meta = INDICATOR_META[key];
  const state = normalizeIndicatorState(row?.state);
  const stateMeta = STATE_META[state] ?? STATE_META.neutro;
  const showMetric = state !== 'neutro' && row?.metric != null;
  const metricLabel = showMetric ? formatChurnMetric(key, row?.metric ?? null) : null;

  return { meta, state, stateMeta, metricLabel };
}
