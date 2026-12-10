import { z } from 'zod';
export declare const fleetOverviewQuerySchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    itemType: z.ZodOptional<z.ZodEnum<["carrier", "fleet", "truck", "truck_document", "driver_document", "tank", "compartment", "tire", "driver"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
    sortOrder?: "asc" | "desc";
    itemType?: "driver" | "tank" | "truck" | "fleet" | "carrier" | "truck_document" | "driver_document" | "compartment" | "tire";
}, {
    search?: unknown;
    page?: unknown;
    limit?: unknown;
    sortOrder?: "asc" | "desc";
    itemType?: "driver" | "tank" | "truck" | "fleet" | "carrier" | "truck_document" | "driver_document" | "compartment" | "tire";
}>;
export type FleetOverviewQueryInput = z.infer<typeof fleetOverviewQuerySchema>;
export declare class FleetOverviewQueryDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        search: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        itemType: z.ZodOptional<z.ZodEnum<["carrier", "fleet", "truck", "truck_document", "driver_document", "tank", "compartment", "tire", "driver"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        search?: string;
        page?: number;
        limit?: number;
        sortOrder?: "asc" | "desc";
        itemType?: "driver" | "tank" | "truck" | "fleet" | "carrier" | "truck_document" | "driver_document" | "compartment" | "tire";
    }, {
        search?: unknown;
        page?: unknown;
        limit?: unknown;
        sortOrder?: "asc" | "desc";
        itemType?: "driver" | "tank" | "truck" | "fleet" | "carrier" | "truck_document" | "driver_document" | "compartment" | "tire";
    }>;
}
