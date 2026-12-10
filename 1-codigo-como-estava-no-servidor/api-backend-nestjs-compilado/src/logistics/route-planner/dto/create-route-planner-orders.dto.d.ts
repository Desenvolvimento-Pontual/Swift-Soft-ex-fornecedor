import { z } from 'zod';
export declare const createRoutePlannerOrdersSchema: z.ZodEffects<z.ZodObject<{
    deliveryId: z.ZodOptional<z.ZodString>;
    driverId: z.ZodOptional<z.ZodString>;
    truckId: z.ZodOptional<z.ZodString>;
    scheduledAt: z.ZodEffects<z.ZodDate, Date, Date>;
    orders: z.ZodArray<z.ZodObject<{
        orderId: z.ZodString;
        orderPosition: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        orderId?: string;
        orderPosition?: number;
    }, {
        orderId?: string;
        orderPosition?: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    truckId?: string;
    deliveryId?: string;
    driverId?: string;
    scheduledAt?: Date;
    orders?: {
        orderId?: string;
        orderPosition?: number;
    }[];
}, {
    truckId?: string;
    deliveryId?: string;
    driverId?: string;
    scheduledAt?: Date;
    orders?: {
        orderId?: string;
        orderPosition?: number;
    }[];
}>, {
    truckId?: string;
    deliveryId?: string;
    driverId?: string;
    scheduledAt?: Date;
    orders?: {
        orderId?: string;
        orderPosition?: number;
    }[];
}, {
    truckId?: string;
    deliveryId?: string;
    driverId?: string;
    scheduledAt?: Date;
    orders?: {
        orderId?: string;
        orderPosition?: number;
    }[];
}>;
export declare class CreateRoutePlannerOrdersDto {
    static schema: z.ZodEffects<z.ZodObject<{
        deliveryId: z.ZodOptional<z.ZodString>;
        driverId: z.ZodOptional<z.ZodString>;
        truckId: z.ZodOptional<z.ZodString>;
        scheduledAt: z.ZodEffects<z.ZodDate, Date, Date>;
        orders: z.ZodArray<z.ZodObject<{
            orderId: z.ZodString;
            orderPosition: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            orderId?: string;
            orderPosition?: number;
        }, {
            orderId?: string;
            orderPosition?: number;
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        truckId?: string;
        deliveryId?: string;
        driverId?: string;
        scheduledAt?: Date;
        orders?: {
            orderId?: string;
            orderPosition?: number;
        }[];
    }, {
        truckId?: string;
        deliveryId?: string;
        driverId?: string;
        scheduledAt?: Date;
        orders?: {
            orderId?: string;
            orderPosition?: number;
        }[];
    }>, {
        truckId?: string;
        deliveryId?: string;
        driverId?: string;
        scheduledAt?: Date;
        orders?: {
            orderId?: string;
            orderPosition?: number;
        }[];
    }, {
        truckId?: string;
        deliveryId?: string;
        driverId?: string;
        scheduledAt?: Date;
        orders?: {
            orderId?: string;
            orderPosition?: number;
        }[];
    }>;
}
