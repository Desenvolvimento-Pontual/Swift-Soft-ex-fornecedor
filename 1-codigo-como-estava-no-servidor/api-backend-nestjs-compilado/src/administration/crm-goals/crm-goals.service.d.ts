import { Repository } from 'typeorm';
import { CrmGoal } from './entities/crm-goal.entity';
import { CrmGoalHistoryQueryDto, CreateCrmGoalDto, DeleteCrmGoalPayloadDto, ListCrmGoalsQueryDto, UpdateCrmGoalPayloadDto } from './crm-goals.schema';
import { Product } from '../products/product.entity';
import { AuditService } from '../../audit/audit.service';
import { User } from '../users/user.entity';
export declare class CrmGoalsService {
    private readonly goalRepo;
    private readonly productRepo;
    private readonly userRepo;
    private readonly audit;
    constructor(goalRepo: Repository<CrmGoal>, productRepo: Repository<Product>, userRepo: Repository<User>, audit: AuditService);
    private directionByMetric;
    private normalizeScopeRef;
    private validateScopeRef;
    private assertNoOverlap;
    create(dto: CreateCrmGoalDto, userId: string | null): Promise<{
        message: string;
        data: CrmGoal;
    }>;
    list(query: ListCrmGoalsQueryDto): Promise<{
        data: CrmGoal[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    update(id: string, payload: UpdateCrmGoalPayloadDto, userId: string | null): Promise<{
        message: string;
        data: CrmGoal;
    }>;
    remove(id: string, payload: DeleteCrmGoalPayloadDto, userId: string | null): Promise<{
        message: string;
    }>;
    history(id: string, query: CrmGoalHistoryQueryDto): Promise<{
        data: {
            action: import("../../audit/entities/audit-log.entity").AuditAction;
            at: Date;
            userId: string;
            userName: string;
            reason: any;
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
