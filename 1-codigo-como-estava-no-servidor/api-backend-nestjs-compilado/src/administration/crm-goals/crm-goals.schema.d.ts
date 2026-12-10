import { z } from 'zod';
import { CrmGoalDirection, CrmGoalMetricKey, CrmGoalScopeType } from './entities/crm-goal.entity';
export declare const CreateCrmGoalSchema: z.ZodEffects<z.ZodObject<{
    name: z.ZodString;
    metricKey: z.ZodNativeEnum<typeof CrmGoalMetricKey>;
    scopeType: z.ZodDefault<z.ZodNativeEnum<typeof CrmGoalScopeType>>;
    scopeRef: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    periodStart: z.ZodDate;
    periodEnd: z.ZodDate;
    targetValue: z.ZodNumber;
    direction: z.ZodOptional<z.ZodNativeEnum<typeof CrmGoalDirection>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    isActive?: boolean;
    direction?: CrmGoalDirection;
    metricKey?: CrmGoalMetricKey;
    scopeType?: CrmGoalScopeType;
    scopeRef?: string;
    periodStart?: Date;
    periodEnd?: Date;
    targetValue?: number;
}, {
    name?: string;
    isActive?: boolean;
    direction?: CrmGoalDirection;
    metricKey?: CrmGoalMetricKey;
    scopeType?: CrmGoalScopeType;
    scopeRef?: string;
    periodStart?: Date;
    periodEnd?: Date;
    targetValue?: number;
}>, {
    name?: string;
    isActive?: boolean;
    direction?: CrmGoalDirection;
    metricKey?: CrmGoalMetricKey;
    scopeType?: CrmGoalScopeType;
    scopeRef?: string;
    periodStart?: Date;
    periodEnd?: Date;
    targetValue?: number;
}, {
    name?: string;
    isActive?: boolean;
    direction?: CrmGoalDirection;
    metricKey?: CrmGoalMetricKey;
    scopeType?: CrmGoalScopeType;
    scopeRef?: string;
    periodStart?: Date;
    periodEnd?: Date;
    targetValue?: number;
}>;
export type CreateCrmGoalDto = z.infer<typeof CreateCrmGoalSchema>;
export declare const UpdateCrmGoalSchema: z.ZodEffects<z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    metricKey: z.ZodOptional<z.ZodNativeEnum<typeof CrmGoalMetricKey>>;
    scopeType: z.ZodOptional<z.ZodDefault<z.ZodNativeEnum<typeof CrmGoalScopeType>>>;
    scopeRef: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
    periodStart: z.ZodOptional<z.ZodDate>;
    periodEnd: z.ZodOptional<z.ZodDate>;
    targetValue: z.ZodOptional<z.ZodNumber>;
    direction: z.ZodOptional<z.ZodOptional<z.ZodNativeEnum<typeof CrmGoalDirection>>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    isActive?: boolean;
    direction?: CrmGoalDirection;
    metricKey?: CrmGoalMetricKey;
    scopeType?: CrmGoalScopeType;
    scopeRef?: string;
    periodStart?: Date;
    periodEnd?: Date;
    targetValue?: number;
}, {
    name?: string;
    isActive?: boolean;
    direction?: CrmGoalDirection;
    metricKey?: CrmGoalMetricKey;
    scopeType?: CrmGoalScopeType;
    scopeRef?: string;
    periodStart?: Date;
    periodEnd?: Date;
    targetValue?: number;
}>, {
    name?: string;
    isActive?: boolean;
    direction?: CrmGoalDirection;
    metricKey?: CrmGoalMetricKey;
    scopeType?: CrmGoalScopeType;
    scopeRef?: string;
    periodStart?: Date;
    periodEnd?: Date;
    targetValue?: number;
}, {
    name?: string;
    isActive?: boolean;
    direction?: CrmGoalDirection;
    metricKey?: CrmGoalMetricKey;
    scopeType?: CrmGoalScopeType;
    scopeRef?: string;
    periodStart?: Date;
    periodEnd?: Date;
    targetValue?: number;
}>;
export type UpdateCrmGoalDto = z.infer<typeof UpdateCrmGoalSchema>;
export declare const UpdateCrmGoalPayloadSchema: z.ZodObject<{
    changes: z.ZodEffects<z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        metricKey: z.ZodOptional<z.ZodNativeEnum<typeof CrmGoalMetricKey>>;
        scopeType: z.ZodOptional<z.ZodDefault<z.ZodNativeEnum<typeof CrmGoalScopeType>>>;
        scopeRef: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodString>>>;
        periodStart: z.ZodOptional<z.ZodDate>;
        periodEnd: z.ZodOptional<z.ZodDate>;
        targetValue: z.ZodOptional<z.ZodNumber>;
        direction: z.ZodOptional<z.ZodOptional<z.ZodNativeEnum<typeof CrmGoalDirection>>>;
        isActive: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        isActive?: boolean;
        direction?: CrmGoalDirection;
        metricKey?: CrmGoalMetricKey;
        scopeType?: CrmGoalScopeType;
        scopeRef?: string;
        periodStart?: Date;
        periodEnd?: Date;
        targetValue?: number;
    }, {
        name?: string;
        isActive?: boolean;
        direction?: CrmGoalDirection;
        metricKey?: CrmGoalMetricKey;
        scopeType?: CrmGoalScopeType;
        scopeRef?: string;
        periodStart?: Date;
        periodEnd?: Date;
        targetValue?: number;
    }>, {
        name?: string;
        isActive?: boolean;
        direction?: CrmGoalDirection;
        metricKey?: CrmGoalMetricKey;
        scopeType?: CrmGoalScopeType;
        scopeRef?: string;
        periodStart?: Date;
        periodEnd?: Date;
        targetValue?: number;
    }, {
        name?: string;
        isActive?: boolean;
        direction?: CrmGoalDirection;
        metricKey?: CrmGoalMetricKey;
        scopeType?: CrmGoalScopeType;
        scopeRef?: string;
        periodStart?: Date;
        periodEnd?: Date;
        targetValue?: number;
    }>;
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    reason?: string;
    changes?: {
        name?: string;
        isActive?: boolean;
        direction?: CrmGoalDirection;
        metricKey?: CrmGoalMetricKey;
        scopeType?: CrmGoalScopeType;
        scopeRef?: string;
        periodStart?: Date;
        periodEnd?: Date;
        targetValue?: number;
    };
}, {
    reason?: string;
    changes?: {
        name?: string;
        isActive?: boolean;
        direction?: CrmGoalDirection;
        metricKey?: CrmGoalMetricKey;
        scopeType?: CrmGoalScopeType;
        scopeRef?: string;
        periodStart?: Date;
        periodEnd?: Date;
        targetValue?: number;
    };
}>;
export type UpdateCrmGoalPayloadDto = z.infer<typeof UpdateCrmGoalPayloadSchema>;
export declare const DeleteCrmGoalPayloadSchema: z.ZodObject<{
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    reason?: string;
}, {
    reason?: string;
}>;
export type DeleteCrmGoalPayloadDto = z.infer<typeof DeleteCrmGoalPayloadSchema>;
export declare const ListCrmGoalsQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    metricKey: z.ZodOptional<z.ZodNativeEnum<typeof CrmGoalMetricKey>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    isActive?: boolean;
    page?: number;
    limit?: number;
    metricKey?: CrmGoalMetricKey;
}, {
    isActive?: boolean;
    page?: number;
    limit?: number;
    metricKey?: CrmGoalMetricKey;
}>;
export type ListCrmGoalsQueryDto = z.infer<typeof ListCrmGoalsQuerySchema>;
export declare const CrmGoalHistoryQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    page?: number;
    limit?: number;
}, {
    page?: number;
    limit?: number;
}>;
export type CrmGoalHistoryQueryDto = z.infer<typeof CrmGoalHistoryQuerySchema>;
