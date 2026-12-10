import { Order } from './order.entity';
export type OrderAuditAction = 'create' | 'update' | 'delete' | 'status';
export declare class OrderAudit {
    id: string;
    description: string;
    object: {
        user: {
            id: string;
            name: string;
        };
        before: Record<string, unknown> | null;
        after: Record<string, unknown> | null;
        action: OrderAuditAction;
    };
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    logisticOrderId: string;
    order?: Order;
}
