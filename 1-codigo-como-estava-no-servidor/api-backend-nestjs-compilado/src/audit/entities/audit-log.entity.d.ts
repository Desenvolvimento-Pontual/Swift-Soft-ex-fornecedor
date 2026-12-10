export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE';
export declare class AuditLog {
    id: string;
    userId: string | null;
    entity: string;
    entityId: string;
    action: AuditAction;
    before: any | null;
    after: any | null;
    ip: string | null;
    userAgent: string | null;
    createdAt: Date;
}
