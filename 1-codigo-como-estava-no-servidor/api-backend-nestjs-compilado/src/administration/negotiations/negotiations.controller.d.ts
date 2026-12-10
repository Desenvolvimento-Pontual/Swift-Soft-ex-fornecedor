import { NegotiationsService } from './negotiations.service';
import { CrmDashboardResponseDto } from './dto/crm-dashboard-response.dto';
import { SellersDashboardPeriod, SellersDashboardResponseDto } from './dto/sellers-dashboard-response.dto';
export declare class NegotiationsController {
    private readonly svc;
    constructor(svc: NegotiationsService);
    crmDashboard(startDate?: string, endDate?: string, groupBy?: 'monthly' | 'quarterly'): Promise<CrmDashboardResponseDto>;
    sellersDashboard(startDate?: string, endDate?: string, period?: SellersDashboardPeriod, region?: string, search?: string): Promise<SellersDashboardResponseDto>;
    list(page?: string | number, limit?: string | number, requesterId?: string): Promise<{
        data: import("./negotiation.entity").Negotiation[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    history(id: string, page?: string | number, limit?: string | number, requesterId?: string): Promise<{
        data: {
            action: import("../../audit/entities/audit-log.entity").AuditAction;
            userId: string;
            userName: string;
            at: Date;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    update(id: string, body: any, requesterId: string): Promise<{
        message: string;
        data: import("./negotiation.entity").Negotiation;
        lastChange?: {
            userId: string | null;
            userName: string | null;
            at: Date;
        } | null;
    }>;
    conclude(body: any, userId: string): Promise<{
        message: string;
        data: any;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    marketIndicatorsSnapshots(id: string): Promise<import("./negotiation-market-indicators-snapshot.entity").NegotiationMarketIndicatorsSnapshot[]>;
}
