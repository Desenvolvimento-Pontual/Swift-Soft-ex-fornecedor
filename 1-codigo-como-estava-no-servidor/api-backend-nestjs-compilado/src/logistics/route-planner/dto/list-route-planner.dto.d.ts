import { z } from 'zod';
import { LogisticDeliveryStatus } from '../entities/logistic-delivery.entity';
export declare const listRoutePlannerSchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodNumber>;
    limit: z.ZodOptional<z.ZodNumber>;
    scheduledAt: z.ZodOptional<z.ZodString>;
    status: z.ZodEffects<z.ZodOptional<z.ZodArray<z.ZodNativeEnum<typeof LogisticDeliveryStatus>, "many">>, LogisticDeliveryStatus[], unknown>;
    driverId: z.ZodOptional<z.ZodString>;
    truckId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: LogisticDeliveryStatus[];
    page?: number;
    limit?: number;
    truckId?: string;
    driverId?: string;
    scheduledAt?: string;
}, {
    status?: unknown;
    page?: number;
    limit?: number;
    truckId?: string;
    driverId?: string;
    scheduledAt?: string;
}>;
export declare class ListRoutePlannerDto {
    static schema: z.ZodObject<{
        page: z.ZodOptional<z.ZodNumber>;
        limit: z.ZodOptional<z.ZodNumber>;
        scheduledAt: z.ZodOptional<z.ZodString>;
        status: z.ZodEffects<z.ZodOptional<z.ZodArray<z.ZodNativeEnum<typeof LogisticDeliveryStatus>, "many">>, LogisticDeliveryStatus[], unknown>;
        driverId: z.ZodOptional<z.ZodString>;
        truckId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status?: LogisticDeliveryStatus[];
        page?: number;
        limit?: number;
        truckId?: string;
        driverId?: string;
        scheduledAt?: string;
    }, {
        status?: unknown;
        page?: number;
        limit?: number;
        truckId?: string;
        driverId?: string;
        scheduledAt?: string;
    }>;
}
