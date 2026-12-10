import { Repository } from 'typeorm';
import { Negotiation } from './negotiation.entity';
import { NegotiationMarketIndicatorsSnapshot } from './negotiation-market-indicators-snapshot.entity';
import { RedisService } from '../../_common/redis/redis.service';
import { AuditService } from '../../audit/audit.service';
import { User } from '../users/user.entity';
import { StorageMovementsService } from '../../logistics/storage/movements/movements.service';
import { OrdersService } from '../../logistics/orders/orders.service';
import { Product } from '../products/product.entity';
import { Address } from '../customers/entities/address.entity';
import { CrmDashboardResponseDto } from './dto/crm-dashboard-response.dto';
import { SellersDashboardPeriod, SellersDashboardResponseDto } from './dto/sellers-dashboard-response.dto';
import { CrmGoal } from '../crm-goals/entities/crm-goal.entity';
export declare class NegotiationsService {
    private readonly repo;
    private readonly userRepo;
    private readonly productRepo;
    private readonly addressRepo;
    private readonly crmGoalRepo;
    private readonly audit;
    private readonly redis;
    private readonly storageMovementsService;
    private readonly ordersService;
    private readonly marketSnapshotRepo;
    private readonly redisCurrentKey;
    constructor(repo: Repository<Negotiation>, userRepo: Repository<User>, productRepo: Repository<Product>, addressRepo: Repository<Address>, crmGoalRepo: Repository<CrmGoal>, audit: AuditService, redis: RedisService, storageMovementsService: StorageMovementsService, ordersService: OrdersService, marketSnapshotRepo: Repository<NegotiationMarketIndicatorsSnapshot>);
    private shouldGenerateOrder;
    private asNumber;
    private firstNumeric;
    private resolveVolumeFromPayload;
    private resolveRevenueFromPayload;
    private resolveCostFromPayload;
    private formatPeriodKey;
    private resolveRegionFromPayload;
    private normalizeText;
    private resolveBrazilMacroRegion;
    private pickTopSellerRow;
    private formatDateOnly;
    getSellersDashboardMetrics(params: {
        startDate: Date;
        endDate: Date;
        period: SellersDashboardPeriod;
        region?: string;
        search?: string;
    }): Promise<SellersDashboardResponseDto>;
    getCrmDashboardMetrics(params: {
        startDate: Date;
        endDate: Date;
        groupBy: 'monthly' | 'quarterly';
    }): Promise<CrmDashboardResponseDto>;
    private syncReservationLifecycle;
    private saveMarketIndicatorsSnapshot;
    list(params: {
        page?: number;
        limit?: number;
        requesterId: string;
    }): Promise<{
        data: Negotiation[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    conclude(body: any, createdById: string): Promise<{
        message: string;
        data: Negotiation;
    }>;
    update(id: string, body: any, requesterId: string): Promise<{
        message: string;
        data: Negotiation;
        lastChange?: {
            userId: string | null;
            userName: string | null;
            at: Date;
        } | null;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    history(params: {
        id: string;
        page?: number;
        limit?: number;
        requesterId: string;
    }): Promise<{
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
    getMarketIndicatorsSnapshots(negotiationId: string): Promise<NegotiationMarketIndicatorsSnapshot[]>;
}
