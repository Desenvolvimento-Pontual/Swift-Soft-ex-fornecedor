export type SellersDashboardPeriod = 'day' | 'week' | 'month';
export type SellersDashboardRow = {
    sellerId: string;
    sellerName: string;
    region: string;
    soldVolume: number;
    netRevenue: number;
    contributionMarginPercent: number;
    activeCustomers: number;
    negotiationsCount: number;
};
export type SellersDashboardResponseDto = {
    period: {
        startDate: string;
        endDate: string;
        period: SellersDashboardPeriod;
        region: string | null;
        search: string | null;
    };
    summary: {
        topByMargin: SellersDashboardRow | null;
        topByVolume: SellersDashboardRow | null;
        topByCustomers: SellersDashboardRow | null;
    };
    data: SellersDashboardRow[];
};
