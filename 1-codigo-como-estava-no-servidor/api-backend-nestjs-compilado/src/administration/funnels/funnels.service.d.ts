import { Repository } from 'typeorm';
import { Funnel } from './funnels.entity';
import { CreateFunnelDto, FunnelPaginationDto, UpdateFunnelDto } from './funnels.schema';
import { AuditService } from '../../audit/audit.service';
import { User } from '../users/user.entity';
import { Stage } from '../stages/stage.entity';
export declare class FunnelsService {
    private readonly funnelRepo;
    private readonly userRepo;
    private readonly stageRepo;
    private readonly audit;
    constructor(funnelRepo: Repository<Funnel>, userRepo: Repository<User>, stageRepo: Repository<Stage>, audit: AuditService);
    create(dto: CreateFunnelDto, createdById?: string): Promise<{
        message: string;
        data: Funnel;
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
            funnel?: Funnel | null;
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
    listStagesByFunnelId(funnelId: string): Promise<{
        data: {
            displayLabel: string;
            id: string;
            funnelId: string | null;
            name: string;
            description: string | null;
            color: string | null;
            order: number;
            funnel?: Funnel | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        }[];
        stagesCount: number;
    }>;
    update(id: string, dto: UpdateFunnelDto, requesterId?: string): Promise<{
        message: string;
        data: Funnel;
        lastChange: {
            userId: string | null;
            userName: string | null;
            at: Date;
        };
    }>;
    softDelete(id: string, requesterId?: string): Promise<{
        message: string;
    }>;
    remove(id: string, requesterId?: string): Promise<{
        message: string;
    }>;
    history(params: {
        id: string;
        page?: number;
        limit?: number;
        requesterId?: string;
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
}
