import { z } from 'zod';
export declare const CreateFunnelSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    team: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    color?: string;
    team?: string;
}, {
    name?: string;
    description?: string;
    color?: string;
    team?: string;
}>;
export type CreateFunnelDto = z.infer<typeof CreateFunnelSchema>;
export declare const UpdateFunnelSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    color: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    team: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    color?: string;
    team?: string;
}, {
    name?: string;
    description?: string;
    color?: string;
    team?: string;
}>;
export type UpdateFunnelDto = z.infer<typeof UpdateFunnelSchema>;
export declare const FunnelPaginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
}, {
    search?: string;
    page?: number;
    limit?: number;
}>;
export type FunnelPaginationDto = z.infer<typeof FunnelPaginationSchema>;
