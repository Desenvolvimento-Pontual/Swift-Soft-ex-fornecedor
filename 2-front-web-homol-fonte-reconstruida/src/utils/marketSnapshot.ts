import { fetchInvestingSummary } from 'api/indicators';

export const NEGOTIATION_SNAPSHOT_ASSET_CODES = ['NYF', 'GPR', 'LCO', 'CL', 'ZL', 'usd_brl'] as const;
export type NegotiationSnapshotAssetCode = (typeof NEGOTIATION_SNAPSHOT_ASSET_CODES)[number];

export type MarketSnapshot = {
  capturedAt: string; // ISO
  values: Record<NegotiationSnapshotAssetCode, number | null>;
};

/** Linha retornada por GET /negotiations/:id/market-indicators-snapshots */
export type MarketIndicatorSnapshotRow = {
  snapshotKind?: string | null;
  assetKey?: string | null;
  value?: string | number | null;
  marketScrapedAt?: string | null;
  createdAt?: string | null;
};

export type ParsedMarketIndicatorSnapshots = {
  marketSnapshotOnStart: MarketSnapshot | null;
  marketSnapshotOnFinish: MarketSnapshot | null;
};

function normalizeAssetKey(s: unknown): string {
  const str = String(s ?? '').trim().toLowerCase();
  // normaliza para comparar com "usd_brl" mesmo se vier como "USD/BRL", "usd brl", etc.
  return str.replace(/[^a-z0-9]+/g, '_');
}

function resolveSnapshotAssetCode(assetKey?: string | null): NegotiationSnapshotAssetCode | null {
  const key = normalizeAssetKey(assetKey);
  if (!key) return null;
  if (key === 'usd_brl') return 'usd_brl';
  const upper = key.toUpperCase();
  if ((NEGOTIATION_SNAPSHOT_ASSET_CODES as readonly string[]).includes(upper)) {
    return upper as NegotiationSnapshotAssetCode;
  }
  return null;
}

export function normalizeMarketSnapshotKind(kind?: string | null): 'started' | 'concluded' | null {
  const k = String(kind ?? '')
    .trim()
    .toLowerCase();
  if (!k) return null;
  if (k === 'started' || k === 'start' || k === 'on_start' || k === 'inicio' || k === 'início') {
    return 'started';
  }
  if (
    k === 'concluded' ||
    k === 'finished' ||
    k === 'finish' ||
    k === 'on_finish' ||
    k === 'closed' ||
    k === 'fechado' ||
    k === 'fechada'
  ) {
    return 'concluded';
  }
  return null;
}

function parseSnapshotNumericValue(value?: string | number | null): number | null {
  if (value == null || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;

  const raw = String(value).trim();
  if (!raw) return null;

  // API costuma enviar "104.75" (ponto decimal)
  const asEnglish = Number(raw);
  if (Number.isFinite(asEnglish)) return asEnglish;

  // Fallback texto BR: "104,75"
  const asBrazilian = Number(raw.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(asBrazilian) ? asBrazilian : null;
}

function emptySnapshotValues(): Record<NegotiationSnapshotAssetCode, number | null> {
  const values = {} as Record<NegotiationSnapshotAssetCode, number | null>;
  NEGOTIATION_SNAPSHOT_ASSET_CODES.forEach((code) => {
    values[code] = null;
  });
  return values;
}

/** Agrupa linhas do backend (uma por ativo) em um MarketSnapshot. */
export function marketIndicatorRowsToSnapshot(rows: MarketIndicatorSnapshotRow[]): MarketSnapshot | null {
  if (!rows.length) return null;

  const values = emptySnapshotValues();
  let capturedAt = '';

  for (const row of rows) {
    const code = resolveSnapshotAssetCode(row.assetKey);
    if (!code) continue;

    const numeric = parseSnapshotNumericValue(row.value);
    if (numeric != null) values[code] = numeric;

    const ts = row.marketScrapedAt ?? row.createdAt;
    if (ts) {
      if (!capturedAt || new Date(ts).getTime() >= new Date(capturedAt).getTime()) {
        capturedAt = ts;
      }
    }
  }

  const hasAnyValue = NEGOTIATION_SNAPSHOT_ASSET_CODES.some((code) => values[code] != null);
  if (!hasAnyValue || !capturedAt) return null;

  return { capturedAt, values };
}

function pickLegacyMarketSnapshot(value: unknown): MarketSnapshot | null {
  if (value == null || typeof value !== 'object') return null;
  const snap = value as MarketSnapshot;
  if (!snap.capturedAt || snap.values == null) return null;
  return snap;
}

/**
 * Converte resposta do GET market-indicators-snapshots (array ou objeto legado).
 */
export function parseMarketIndicatorSnapshotsPayload(raw: unknown): ParsedMarketIndicatorSnapshots {
  if (raw != null && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    const legacyStart =
      pickLegacyMarketSnapshot(obj.marketSnapshotOnStart) ??
      pickLegacyMarketSnapshot(obj.market_snapshot_on_start);
    const legacyFinish =
      pickLegacyMarketSnapshot(obj.marketSnapshotOnFinish) ??
      pickLegacyMarketSnapshot(obj.market_snapshot_on_finish);
    if (legacyStart || legacyFinish) {
      return {
        marketSnapshotOnStart: legacyStart,
        marketSnapshotOnFinish: legacyFinish
      };
    }
  }

  const rows: MarketIndicatorSnapshotRow[] = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { data?: unknown })?.data)
      ? ((raw as { data: MarketIndicatorSnapshotRow[] }).data ?? [])
      : [];

  const startedRows = rows.filter((row) => normalizeMarketSnapshotKind(row.snapshotKind) === 'started');
  const concludedRows = rows.filter((row) => normalizeMarketSnapshotKind(row.snapshotKind) === 'concluded');

  return {
    marketSnapshotOnStart: marketIndicatorRowsToSnapshot(startedRows),
    marketSnapshotOnFinish: marketIndicatorRowsToSnapshot(concludedRows)
  };
}

/**
 * Captura um snapshot dos ativos exibidos em "Indicadores de Mercado".
 * Usa o endpoint do mesmo componente para manter consistência.
 */
export async function captureMarketSnapshot(): Promise<MarketSnapshot | null> {
  try {
    const summary = await fetchInvestingSummary();
    const list = summary.current?.assets?.length ? summary.current.assets : summary.assets;

    if (!Array.isArray(list) || list.length === 0) return null;

    const values = {} as Record<NegotiationSnapshotAssetCode, number | null>;
    NEGOTIATION_SNAPSHOT_ASSET_CODES.forEach((c) => {
      values[c] = null;
    });

    const matchesDesired = (asset: any, desired: NegotiationSnapshotAssetCode) => {
      const key = normalizeAssetKey(asset?.symbol ?? asset?.code ?? asset?.name);
      if (!key) return false;

      if (desired === 'usd_brl') {
        // Aceita variações como "usdbrl", "usd_brl", "usd/brl", etc.
        return key.includes('usd') && key.includes('brl');
      }

      return key === normalizeAssetKey(desired);
    };

    for (const desired of NEGOTIATION_SNAPSHOT_ASSET_CODES) {
      const asset = (list as any[]).find((a) => matchesDesired(a, desired));
      const lastValue =
        asset && typeof asset?.last === 'number'
          ? asset.last
          : asset && typeof asset?.price === 'number'
            ? asset.price
            : null;
      values[desired] = lastValue;
    }

    return {
      capturedAt: new Date().toISOString(),
      values
    };
  } catch {
    return null;
  }
}

