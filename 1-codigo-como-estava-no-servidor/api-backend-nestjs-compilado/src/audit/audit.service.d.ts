import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from './entities/audit-log.entity';
export type AuditMeta = {
    ip?: string | null;
    userAgent?: string | null;
};
export declare class AuditService {
    private auditRepo;
    constructor(auditRepo: Repository<AuditLog>);
    record(params: {
        userId: string | null;
        action: AuditAction;
        entity: string;
        entityId: string;
        before?: any;
        after?: any;
        meta?: AuditMeta;
    }): Promise<Partial<AuditLog>>;
    listByEntity(params: {
        entity: string;
        entityId: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: AuditLog[];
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
