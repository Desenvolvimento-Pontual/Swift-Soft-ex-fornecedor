import { FunnelsService } from './funnels.service';
import { CreateFunnelDto, FunnelPaginationDto, UpdateFunnelDto } from './funnels.schema';
export declare class FunnelsController {
    private readonly funnelsService;
    constructor(funnelsService: FunnelsService);
    create(body: CreateFunnelDto, userId?: string): Promise<{
        message: string;
        data: import("./funnels.entity").Funnel;
    }>;
    findAll(query: FunnelPaginationDto): Promise<{
        data: {
            stagesCount: number;
            id: string;
            name: string;
            description: string | null;
            color: string | null;
            team: string | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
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
    listStages(id: string): Promise<{
        data: {
            displayLabel: string;
            id: string;
            funnelId: string | null;
            name: string;
            description: string | null;
            color: string | null;
            order: number;
            funnel?: import("./funnels.entity").Funnel | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        }[];
        stagesCount: number;
    }>;
    findOne(id: string): Promise<{
        stagesCount: number;
        stages: {
            displayLabel: string;
            id: string;
            funnelId: string | null;
            name: string;
            description: string | null;
            color: string | null;
            order: number;
            funnel?: import("./funnels.entity").Funnel | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        }[];
        id: string;
        name: string;
        description: string | null;
        color: string | null;
        team: string | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
    }>;
    update(id: string, body: UpdateFunnelDto, requesterId?: string): Promise<{
        message: string;
        data: import("./funnels.entity").Funnel;
        lastChange: {
            userId: string | null;
            userName: string | null;
            at: Date;
        };
    }>;
    replace(id: string, body: UpdateFunnelDto, requesterId?: string): Promise<{
        message: string;
        data: import("./funnels.entity").Funnel;
        lastChange: {
            userId: string | null;
            userName: string | null;
            at: Date;
        };
    }>;
    remove(id: string, requesterId?: string): Promise<{
        message: string;
    }>;
    softDelete(id: string, requesterId?: string): Promise<{
        message: string;
    }>;
}
