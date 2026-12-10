import { z } from 'zod';
import { OrderStatus } from '../entities/order.entity';
export declare const createOrderSchema: z.ZodObject<{
    negotiationId: z.ZodString;
    name: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof OrderStatus>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    status?: OrderStatus;
    negotiationId?: string;
}, {
    name?: string;
    description?: string;
    status?: OrderStatus;
    negotiationId?: string;
}>;
export declare class CreateOrderDto {
    static schema: z.ZodObject<{
        negotiationId: z.ZodString;
        name: z.ZodString;
        description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof OrderStatus>>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        status?: OrderStatus;
        negotiationId?: string;
    }, {
        name?: string;
        description?: string;
        status?: OrderStatus;
        negotiationId?: string;
    }>;
}
