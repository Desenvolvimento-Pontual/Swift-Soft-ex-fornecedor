import { z } from 'zod';
import { OrderStatus } from '../entities/order.entity';
export declare const updateOrderSchema: z.ZodEffects<z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof OrderStatus>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    status?: OrderStatus;
}, {
    name?: string;
    description?: string;
    status?: OrderStatus;
}>, {
    name?: string;
    description?: string;
    status?: OrderStatus;
}, {
    name?: string;
    description?: string;
    status?: OrderStatus;
}>;
export declare class UpdateOrderDto {
    static schema: z.ZodEffects<z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof OrderStatus>>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        status?: OrderStatus;
    }, {
        name?: string;
        description?: string;
        status?: OrderStatus;
    }>, {
        name?: string;
        description?: string;
        status?: OrderStatus;
    }, {
        name?: string;
        description?: string;
        status?: OrderStatus;
    }>;
}
