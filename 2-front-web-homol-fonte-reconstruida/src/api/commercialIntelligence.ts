import api from 'utils/axios';

export type CommercialIntelligencePeriodDeltas = {
  revenueBrlPct: number | null;
  volumeLitersPct: number | null;
  concludedCountPct: number | null;
};

export type CommercialIntelligencePreviousPeriod = {
  totalRevenueBrl: number;
  totalVolumeLiters: number;
  concludedCount: number;
};

export type CommercialIntelligenceRevenue = {
  since: string;
  until: string;
  totalRevenueBrl: number;
  totalVolumeLiters: number;
  concludedCount: number;
  averageTicketBrl: number;
  previousPeriod: CommercialIntelligencePreviousPeriod;
  deltas: CommercialIntelligencePeriodDeltas;
};

export type CommercialIntelligenceChurnBucket = {
  status: string;
  count: number;
  share: number;
};

export type CommercialIntelligenceChurn = {
  total: number;
  buckets: CommercialIntelligenceChurnBucket[];
  actionableCount: number;
};

export type CommercialIntelligencePipeline = {
  openCount: number;
  estimatedRevenueBrl: number;
  staleCount: number;
};

export type CommercialIntelligenceFollowUps = {
  pendingForUser: number;
  overdueForUser: number;
  pendingGlobal: number;
};

export type CommercialIntelligenceOpportunity = {
  customerId: string;
  customerName: string;
  score: number;
  reasons: string[];
};

export type CommercialIntelligenceMarketAsset = {
  id: string;
  label: string;
  price: number | null;
  lastText: string | null;
};

export type CommercialIntelligenceMarket = {
  scrapedAt: string;
  assets: CommercialIntelligenceMarketAsset[];
};

export type CommercialIntelligenceOverview = {
  computedAt: string;
  revenue: CommercialIntelligenceRevenue;
  churn: CommercialIntelligenceChurn;
  pipeline: CommercialIntelligencePipeline;
  followUps: CommercialIntelligenceFollowUps;
  topOpportunities: CommercialIntelligenceOpportunity[];
  market: CommercialIntelligenceMarket | null;
};

export type CommercialIntelligenceOverviewQuery = {
  days?: number;
};

function unwrapOverview(payload: unknown): CommercialIntelligenceOverview {
  const record = payload as Record<string, unknown>;
  if (record?.data && typeof record.data === 'object') {
    return record.data as CommercialIntelligenceOverview;
  }
  return payload as CommercialIntelligenceOverview;
}

export async function getCommercialIntelligenceOverview(
  params: CommercialIntelligenceOverviewQuery = {}
): Promise<CommercialIntelligenceOverview> {
  const { data } = await api.get<CommercialIntelligenceOverview | { data: CommercialIntelligenceOverview }>(
    '/commercial-intelligence/overview',
    {
      params: {
        days: params.days ?? 30
      }
    }
  );

  return unwrapOverview(data);
}
