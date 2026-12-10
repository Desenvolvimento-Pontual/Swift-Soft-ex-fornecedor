import axios from 'utils/axios';
import { parseMarketIndicatorSnapshotsPayload, type ParsedMarketIndicatorSnapshots } from 'utils/marketSnapshot';

export type Negotiation = {
  id: string;
  title?: string;
  customerName?: string;
  sellerName?: string;
  /** Nome da etapa (legado) ou objeto populado pelo backend. */
  stage?: string | Record<string, unknown>;
  status?: string;
  /** @deprecated Não é lido pelo dashboard — use totalValue */
  amount?: number;
  quantity?: number;
  totalValue?: number;
  unitPrice?: number;
  payload?: Record<string, unknown>;
  probability?: number;
  expectedCloseDate?: string;
  createdAt?: string;
  updatedAt?: string;
  // campos opcionais de auditoria (se o backend enviar)
  createdByUserId?: string;
  createdByUserName?: string;
  createdByUserEmail?: string;
  updatedByUserId?: string;
  updatedByUserName?: string;
  updatedByUserEmail?: string;
  [key: string]: any;
};

export type NegotiationListResult = {
  message: string;
  data: Negotiation[];
  pagination: { page: number; limit: number; total: number };
};

export type NegotiationUpdateResult = {
  message: string;
  data: Negotiation;
  lastChange?: {
    userId: string;
    at: string;
    // campos opcionais enviados pelo backend
    userName?: string;
    userEmail?: string;
  };
};

export type NegotiationHistoryItem = {
  id: string;
  action?: 'CREATE' | 'UPDATE' | 'DELETE' | string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  at: string;
  [key: string]: any;
};

export type NegotiationHistoryResult = {
  message: string;
  data: NegotiationHistoryItem[];
};

export type ListNegotiationsParams = {
  page?: number;
  limit?: number;
  search?: string;
  sellerId?: string;
  stage?: string;
  status?: string;
};

export type CrmDashboardGroupBy = 'monthly' | 'quarterly';

export type CrmDashboardQuery = {
  startDate?: string;
  endDate?: string;
  groupBy?: CrmDashboardGroupBy;
};

export type SellersDashboardPeriod = 'day' | 'week' | 'month';
export type SellersDashboardRegion = 'Sudeste' | 'Sul' | 'Centro-Oeste' | 'Nordeste' | 'Norte';

export type SellersDashboardQuery = {
  startDate?: string;
  endDate?: string;
  period?: SellersDashboardPeriod;
  region?: SellersDashboardRegion;
  search?: string;
};

export type CrmGoalMetricKey =
  | 'volume_vendido'
  | 'faturamento_liquido'
  | 'margem_contribuicao'
  | 'novos_clientes'
  | 'crescimento_regional'
  | 'margem_produto'
  | 'inadimplencia_maxima'
  | 'nps';

export type CrmGoalScopeType = 'GLOBAL' | 'PRODUCT' | 'REGION' | 'SEGMENT';
export type CrmGoalDirection = 'HIGHER_IS_BETTER' | 'LOWER_IS_BETTER';

export type DashboardDependencyStatus =
  | 'dependente_de_integracao'
  | 'dependente_de_modulo'
  | 'nao_so_dashboard'
  | 'implementado'
  | 'implementado_parcial';

export type DashboardMetasBlock = {
  status: DashboardDependencyStatus;
  message: string;
  comparacaoPlanejadoVsRealizado?: Array<{
    id: string;
    name: string;
    metricKey: CrmGoalMetricKey;
    direction: CrmGoalDirection;
    scopeType: CrmGoalScopeType;
    scopeRef: string | null;
    targetValue: number;
    achievedValue: number;
    attainmentPercent: number | null;
    isAboveGoal: boolean;
  }>;
  identificacaoGaps?: unknown[];
  pontosCriticosBaixoDesempenho?: unknown[];
  evolucaoHistoricaAtingimento?: Array<{
    month: string;
    volumeAtingimentoPercent: number | null;
  }>;
  [key: string]: unknown;
};

export type CrmDashboardRegion = {
  region: string;
  netRevenue: number;
  soldVolume: number;
  contributionMarginPercent: number;
};

export type SellerRow = {
  sellerId: string;
  sellerName: string;
  region: string;
  soldVolume: number;
  netRevenue: number;
  contributionMarginPercent: number;
  activeCustomers: number;
  negotiationsCount: number;
};

export type SellersDashboardSeller = SellerRow;

export type SellersDashboardResponse = {
  period: {
    startDate: string;
    endDate: string;
    period: SellersDashboardPeriod;
    region: string | null;
    search: string | null;
  };
  summary: {
    topByMargin: SellerRow | null;
    topByVolume: SellerRow | null;
    topByCustomers: SellerRow | null;
  };
  data: SellerRow[];
};

export type CrmDashboardResponse = {
  period: {
    startDate: string;
    endDate: string;
    groupBy: CrmDashboardGroupBy;
  };
  indicadores: {
    volumeVendas: number;
    volumeTotalVendas: {
      litros: number;
      reais: number;
    };
    receitaLiquidaTotal: number;
    margemContribuicaoMediaPercent: number;
    ticketMedioPorCliente: number;
    ticketMedioPorClienteDetalhado: {
      emReais: number;
      emLitros: number;
    };
    clientesAtivosNoPeriodo: number;
  };
  evolucaoMesAMes: Array<{
    month: string;
    soldVolume: number;
    netRevenue: number;
  }>;
  comparativoMensalTrimestral?: {
    groupBy: CrmDashboardGroupBy;
    series: Array<{
      period: string;
      soldVolume: number;
      netRevenue: number;
    }>;
  };
  receitaLiquidaPorProduto: Array<{
    productId: string;
    productName: string;
    revenue: number;
    soldVolume: number;
    avgMarginPercent: number;
  }>;
  receitaPorRegiao: CrmDashboardRegion[];
  regioesMaisRelevantes?: {
    porVolume: CrmDashboardRegion[];
    porRentabilidade: CrmDashboardRegion[];
  };
  metas: DashboardMetasBlock;
};

/**
 * Lista negociações da área de CRM.
 * Aceita tanto payloads do tipo {message,data,pagination} quanto um array simples.
 */
export async function listNegotiations(params?: ListNegotiationsParams): Promise<NegotiationListResult> {
  const q: any = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
    search: params?.search || undefined,
    sellerId: params?.sellerId || undefined,
    stage: params?.stage || undefined,
    status: params?.status || undefined
  };

  const { data } = await axios.get<any>('/negotiations', { params: q });

  if (Array.isArray(data)) {
    return {
      message: '',
      data,
      pagination: {
        page: q.page,
        limit: q.limit,
        total: data.length
      }
    };
  }

  return {
    message: data?.message ?? '',
    data: data?.data ?? [],
    pagination: {
      page: data?.pagination?.page ?? q.page,
      limit: data?.pagination?.limit ?? q.limit,
      total: data?.pagination?.total ?? data?.total ?? (Array.isArray(data?.data) ? data.data.length : 0)
    }
  };
}

export async function getCrmDashboard(params?: CrmDashboardQuery): Promise<CrmDashboardResponse> {
  const { data } = await axios.get<{ data?: CrmDashboardResponse } | CrmDashboardResponse>('/negotiations/crm-dashboard', {
    params: {
      startDate: params?.startDate || undefined,
      endDate: params?.endDate || undefined,
      groupBy: params?.groupBy || undefined
    }
  });

  return ((data as any)?.data ?? data) as CrmDashboardResponse;
}

export async function getSellersDashboard(params?: SellersDashboardQuery): Promise<SellersDashboardResponse> {
  const { data } = await axios.get<{ data?: SellersDashboardResponse } | SellersDashboardResponse>('/negotiations/sellers-dashboard', {
    params: {
      startDate: params?.startDate || undefined,
      endDate: params?.endDate || undefined,
      period: params?.period || undefined,
      region: params?.region || undefined,
      search: params?.search || undefined
    }
  });

  const payload = data as any;

  if (payload?.summary && Array.isArray(payload?.data)) {
    return payload as SellersDashboardResponse;
  }

  return (payload?.data ?? payload) as SellersDashboardResponse;
}

/**
 * Cria uma nova negociação.
 * O payload é flexível para se adaptar ao backend atual.
 */
export async function createNegotiation(payload: Record<string, any>): Promise<Negotiation> {
  const { data } = await axios.post<Negotiation>('/negotiations', payload);
  return data;
}

/**
 * Atualiza uma negociação existente.
 * Mantém o payload flexível para acompanhar o backend atual.
 */
export async function updateNegotiation(id: string, payload: Record<string, any>): Promise<NegotiationUpdateResult> {
  const { data } = await axios.put<NegotiationUpdateResult>(`/negotiations/${id}`, payload);
  return data;
}

/**
 * Remove uma negociação.
 */
export async function deleteNegotiation(id: string): Promise<void> {
  await axios.delete(`/negotiations/${id}`);
}

/**
 * Retorna o histórico de alterações de uma negociação.
 * Usa o endpoint GET /negotiations/{id}/history.
 */
export async function getNegotiationHistory(id: string): Promise<NegotiationHistoryResult> {
  const { data } = await axios.get<NegotiationHistoryResult>(`/negotiations/${id}/history`);
  return data;
}

export type NegotiationMarketIndicatorSnapshots = ParsedMarketIndicatorSnapshots;

/**
 * Snapshots de indicadores de mercado (início/fim) gravados na negociação.
 * GET /negotiations/{id}/market-indicators-snapshots — array com snapshotKind + assetKey.
 */
export async function getNegotiationMarketIndicatorSnapshots(
  id: string
): Promise<NegotiationMarketIndicatorSnapshots> {
  if (!id) throw new Error('Negociação não informada');
  const { data } = await axios.get<unknown>(`/negotiations/${id}/market-indicators-snapshots`);
  const raw = (data as { data?: unknown })?.data ?? data;
  return parseMarketIndicatorSnapshotsPayload(raw);
}


