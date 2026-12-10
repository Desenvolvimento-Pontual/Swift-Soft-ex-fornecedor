import { z } from 'zod';
export declare const AiUsageRecordSchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodString;
    model: z.ZodString;
    userId: z.ZodOptional<z.ZodString>;
    userName: z.ZodOptional<z.ZodString>;
    requestId: z.ZodOptional<z.ZodString>;
    callName: z.ZodOptional<z.ZodString>;
    promptTokens: z.ZodOptional<z.ZodNumber>;
    completionTokens: z.ZodOptional<z.ZodNumber>;
    cachedTokens: z.ZodOptional<z.ZodNumber>;
    totalTokens: z.ZodOptional<z.ZodNumber>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id?: string;
    createdAt?: string;
    userId?: string;
    kind?: string;
    userName?: string;
    model?: string;
    requestId?: string;
    callName?: string;
    promptTokens?: number;
    completionTokens?: number;
    cachedTokens?: number;
    totalTokens?: number;
}, {
    id?: string;
    createdAt?: string;
    userId?: string;
    kind?: string;
    userName?: string;
    model?: string;
    requestId?: string;
    callName?: string;
    promptTokens?: number;
    completionTokens?: number;
    cachedTokens?: number;
    totalTokens?: number;
}>;
export type AiUsageRecord = z.infer<typeof AiUsageRecordSchema>;
export declare const ListAiUsageQuerySchema: z.ZodObject<{
    model: z.ZodOptional<z.ZodString>;
    userId: z.ZodOptional<z.ZodString>;
    kind: z.ZodOptional<z.ZodString>;
    limit: z.ZodOptional<z.ZodNumber>;
    offset: z.ZodOptional<z.ZodNumber>;
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    order: z.ZodOptional<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    userId?: string;
    kind?: string;
    order?: "asc" | "desc";
    limit?: number;
    model?: string;
    offset?: number;
    from?: string;
    to?: string;
}, {
    userId?: string;
    kind?: string;
    order?: "asc" | "desc";
    limit?: number;
    model?: string;
    offset?: number;
    from?: string;
    to?: string;
}>;
export type ListAiUsageQuery = z.infer<typeof ListAiUsageQuerySchema>;
export declare class ListAiUsageQueryDto {
    static schema: z.ZodObject<{
        model: z.ZodOptional<z.ZodString>;
        userId: z.ZodOptional<z.ZodString>;
        kind: z.ZodOptional<z.ZodString>;
        limit: z.ZodOptional<z.ZodNumber>;
        offset: z.ZodOptional<z.ZodNumber>;
        from: z.ZodOptional<z.ZodString>;
        to: z.ZodOptional<z.ZodString>;
        order: z.ZodOptional<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        userId?: string;
        kind?: string;
        order?: "asc" | "desc";
        limit?: number;
        model?: string;
        offset?: number;
        from?: string;
        to?: string;
    }, {
        userId?: string;
        kind?: string;
        order?: "asc" | "desc";
        limit?: number;
        model?: string;
        offset?: number;
        from?: string;
        to?: string;
    }>;
}
export declare const SummaryAiUsageQuerySchema: z.ZodObject<{
    model: z.ZodOptional<z.ZodString>;
    userId: z.ZodOptional<z.ZodString>;
    kind: z.ZodOptional<z.ZodString>;
    topUsers: z.ZodOptional<z.ZodNumber>;
    topModels: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    userId?: string;
    kind?: string;
    model?: string;
    topUsers?: number;
    topModels?: number;
}, {
    userId?: string;
    kind?: string;
    model?: string;
    topUsers?: number;
    topModels?: number;
}>;
export type SummaryAiUsageQuery = z.infer<typeof SummaryAiUsageQuerySchema>;
export declare class SummaryAiUsageQueryDto {
    static schema: z.ZodObject<{
        model: z.ZodOptional<z.ZodString>;
        userId: z.ZodOptional<z.ZodString>;
        kind: z.ZodOptional<z.ZodString>;
        topUsers: z.ZodOptional<z.ZodNumber>;
        topModels: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        userId?: string;
        kind?: string;
        model?: string;
        topUsers?: number;
        topModels?: number;
    }, {
        userId?: string;
        kind?: string;
        model?: string;
        topUsers?: number;
        topModels?: number;
    }>;
}
export interface AiUsageAgg {
    calls: number;
    promptTokens: number;
    completionTokens: number;
    cachedTokens: number;
    totalTokens: number;
    costUsd?: number;
    updatedAt: string;
}
export interface AiUsageRecordWithCost extends AiUsageRecord {
    costUsd?: number;
}
export interface AiUsageListResponse {
    total: number;
    limit: number;
    offset: number;
    order: 'asc' | 'desc';
    totalCostUsd: number;
    calls: number;
    promptTokens: number;
    completionTokens: number;
    cachedTokens: number;
    totalTokens: number;
    costUsd: number;
    items: AiUsageRecordWithCost[];
}
