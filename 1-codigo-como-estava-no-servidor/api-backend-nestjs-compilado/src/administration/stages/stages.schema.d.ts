import { z } from 'zod';
export declare const CreateStageSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    order: z.ZodDefault<z.ZodNumber>;
    funnelId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    color?: string;
    funnelId?: string;
    order?: number;
}, {
    name?: string;
    description?: string;
    color?: string;
    funnelId?: string;
    order?: number;
}>;
export type CreateStageDto = z.infer<typeof CreateStageSchema>;
export declare const UpdateStageSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    color: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    order: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    funnelId: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    color?: string;
    funnelId?: string;
    order?: number;
}, {
    name?: string;
    description?: string;
    color?: string;
    funnelId?: string;
    order?: number;
}>;
export type UpdateStageDto = z.infer<typeof UpdateStageSchema>;
export declare const StagePaginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
    funnelId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    funnelId?: string;
    search?: string;
    page?: number;
    limit?: number;
}, {
    funnelId?: string;
    search?: string;
    page?: number;
    limit?: number;
}>;
export type StagePaginationDto = z.infer<typeof StagePaginationSchema>;
