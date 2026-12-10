import { z } from 'zod';
export declare const createRuleSchema: z.ZodObject<{
    name: z.ZodEffects<z.ZodString, string, unknown>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
}, {
    name?: unknown;
    description?: unknown;
}>;
export declare const rulesListSchema: z.ZodObject<{
    search: z.ZodOptional<z.ZodString>;
    module: z.ZodOptional<z.ZodString>;
    flat: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    flat?: boolean;
    search?: string;
    module?: string;
}, {
    flat?: boolean;
    search?: string;
    module?: string;
}>;
export type CreateRuleInput = z.infer<typeof createRuleSchema>;
export type RulesListInput = z.infer<typeof rulesListSchema>;
export declare class CreateRuleDto implements CreateRuleInput {
    static schema: z.ZodObject<{
        name: z.ZodEffects<z.ZodString, string, unknown>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
    }, {
        name?: unknown;
        description?: unknown;
    }>;
    name: string;
    description?: string | null;
}
export declare class RulesListDto implements RulesListInput {
    static schema: z.ZodObject<{
        search: z.ZodOptional<z.ZodString>;
        module: z.ZodOptional<z.ZodString>;
        flat: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        flat?: boolean;
        search?: string;
        module?: string;
    }, {
        flat?: boolean;
        search?: string;
        module?: string;
    }>;
    search?: string;
    module?: string;
    flat?: boolean;
}
