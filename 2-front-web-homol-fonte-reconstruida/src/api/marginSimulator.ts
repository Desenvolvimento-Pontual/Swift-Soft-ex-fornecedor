import axios from 'utils/axios';

export type MarginTaxDefaults = {
  icmsRate: number;
  pisRate: number;
  cofinsRate: number;
  operationalCostPerUnit?: number;
  targetMarginPercent?: number;
};

export type MarginTaxLookupParams = {
  uf: string;
  category: string;
};

export type MarginTaxLookupIcms = {
  rate: number;
  ratePercent: string;
  found: boolean;
  note?: string;
};

export type MarginTaxLookupPisCofins = {
  mode: 'per_liter' | 'percent' | string;
  pis?: number;
  cofins?: number;
  pisLabel?: string;
  cofinsLabel?: string;
  note?: string;
};

export type MarginTaxLookupResult = {
  uf: string;
  category: string;
  icms: MarginTaxLookupIcms;
  pisCofins: MarginTaxLookupPisCofins;
};

export type MarginSimulateInput = {
  productId?: string;
  salePricePerUnit: number;
  quantity: number;
  uf?: string;
  replacementCostPerUnit?: number;
  operationalCostPerUnit?: number;
  targetMarginPercent?: number;
  useMarketPrice?: boolean;
  /** Overrides — omitir para usar tabela CONFAZ + monofásico no backend. */
  icmsRate?: number;
  pisRate?: number;
  cofinsRate?: number;
};

export type MarginSimulatorProduct = {
  id: string;
  name: string;
  category?: string | null;
  costPrice?: number | null;
  salePrice?: number | null;
};

export type MarginTaxSources = {
  icms?: string;
  pis?: string;
  cofins?: string;
  [key: string]: string | undefined;
};

export type MarginSimulateInputSummary = {
  totalTaxRate?: number;
  taxSources?: MarginTaxSources;
  [key: string]: unknown;
};

export type MarginPerUnitBreakdown = {
  grossRevenue: number;
  taxes: { icms: number; pis: number; cofins: number; total: number };
  netRevenue: number;
  replacementCost: number;
  operationalCost: number;
  totalVariableCost: number;
  contributionMargin: number;
  contributionMarginPercent: number;
  isViable: boolean;
};

export type MarginScenario = {
  salePricePerUnit: number;
  contributionMarginPercent: number;
  viability: 'negativo' | 'baixo' | 'bom' | string;
};

export type MarginMarketIndicator = {
  id: string;
  label: string;
  price?: number | null;
  lastText?: string | null;
};

export type MarginMarketDerivedCost = {
  brentUsdPerBarrel?: number;
  usdBrl?: number;
  crudeOilCostBrlPerLiter?: number;
  note?: string;
};

export type MarginSimulateResult = {
  product?: MarginSimulatorProduct | null;
  input?: MarginSimulateInputSummary;
  perUnit?: MarginPerUnitBreakdown;
  total?: Record<string, number>;
  suggestions?: {
    minPriceBreakeven?: number;
    minPriceForTargetMargin?: number;
    targetMarginPercent?: number;
    scenarios?: MarginScenario[];
  };
  marketIndicators?: MarginMarketIndicator[];
  marketDerivedCost?: MarginMarketDerivedCost;
};

type ApiEnvelope<T> = { message?: string; data?: T } | T;

function unwrap<T>(payload: ApiEnvelope<T>): T {
  if (payload && typeof payload === 'object' && 'data' in payload && (payload as { data?: T }).data !== undefined) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function getMarginTaxDefaults(): Promise<MarginTaxDefaults> {
  const { data } = await axios.get<ApiEnvelope<MarginTaxDefaults>>('/margin-simulator/tax-defaults');
  return unwrap(data);
}

export async function lookupMarginTaxes(params: MarginTaxLookupParams): Promise<MarginTaxLookupResult> {
  const { data } = await axios.get<ApiEnvelope<MarginTaxLookupResult>>('/margin-simulator/tax-lookup', {
    params: {
      uf: params.uf.trim().toUpperCase(),
      category: params.category.trim().toUpperCase()
    }
  });
  return unwrap(data);
}

export async function simulateMargin(input: MarginSimulateInput): Promise<MarginSimulateResult> {
  const { data } = await axios.post<ApiEnvelope<MarginSimulateResult>>('/margin-simulator/simulate', input);
  return unwrap(data);
}

/** Alias de categorias fiscais (typos / códigos legados → código da tabela CONFAZ). */
const PRODUCT_TAX_CATEGORY_ALIASES: Record<string, string> = {
  DIESEL_S50: 'DIESEL_S500'
};

/** Categoria fiscal do produto (ex.: DIESEL_S10, DIESEL_S500) usada no tax-lookup. */
export function resolveProductTaxCategory(product?: { category?: string | null; taxCategory?: string | null } | null): string | undefined {
  const raw = product?.category ?? product?.taxCategory;
  if (typeof raw !== 'string') return undefined;
  const normalized = raw.trim().toUpperCase();
  if (!normalized) return undefined;
  return PRODUCT_TAX_CATEGORY_ALIASES[normalized] ?? normalized;
}
