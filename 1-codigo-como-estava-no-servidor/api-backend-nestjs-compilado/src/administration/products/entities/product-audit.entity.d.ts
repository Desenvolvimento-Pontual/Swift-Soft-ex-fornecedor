import { Product } from '../product.entity';
export type ProductAuditAction = 'create' | 'update' | 'delete';
export declare class ProductAudit {
    id: string;
    description: string;
    object: {
        user: {
            id: string;
            name: string;
        };
        before: Record<string, unknown> | null;
        after: Record<string, unknown> | null;
        action: ProductAuditAction;
    };
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    productId: string;
    product?: Product;
}
