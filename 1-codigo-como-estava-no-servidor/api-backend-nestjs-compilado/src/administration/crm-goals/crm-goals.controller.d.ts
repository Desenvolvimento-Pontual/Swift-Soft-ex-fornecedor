import { CrmGoalHistoryQueryDto, CreateCrmGoalDto, DeleteCrmGoalPayloadDto, ListCrmGoalsQueryDto, UpdateCrmGoalPayloadDto } from './crm-goals.schema';
import { CrmGoalsService } from './crm-goals.service';
export declare class CrmGoalsController {
    private readonly service;
    constructor(service: CrmGoalsService);
    create(body: CreateCrmGoalDto, userId?: string): Promise<{
        message: string;
        data: import("./entities/crm-goal.entity").CrmGoal;
    }>;
    list(query: ListCrmGoalsQueryDto): Promise<{
        data: import("./entities/crm-goal.entity").CrmGoal[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    update(id: string, body: UpdateCrmGoalPayloadDto, userId?: string): Promise<{
        message: string;
        data: import("./entities/crm-goal.entity").CrmGoal;
    }>;
    remove(id: string, body: DeleteCrmGoalPayloadDto, userId?: string): Promise<{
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
