"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrmGoalHistoryQuerySchema = exports.ListCrmGoalsQuerySchema = exports.DeleteCrmGoalPayloadSchema = exports.UpdateCrmGoalPayloadSchema = exports.UpdateCrmGoalSchema = exports.CreateCrmGoalSchema = void 0;
const zod_1 = require("zod");
const crm_goal_entity_1 = require("./entities/crm-goal.entity");
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CrmGoalBaseSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    metricKey: zod_1.z.nativeEnum(crm_goal_entity_1.CrmGoalMetricKey),
    scopeType: zod_1.z.nativeEnum(crm_goal_entity_1.CrmGoalScopeType).default(crm_goal_entity_1.CrmGoalScopeType.GLOBAL),
    scopeRef: zod_1.z.string().nullable().optional(),
    periodStart: zod_1.z.coerce.date(),
    periodEnd: zod_1.z.coerce.date(),
    targetValue: zod_1.z.coerce.number(),
    direction: zod_1.z.nativeEnum(crm_goal_entity_1.CrmGoalDirection).optional(),
    isActive: zod_1.z.boolean().optional(),
});
const validateCrmGoalScope = (val, ctx) => {
    const ref = typeof val.scopeRef === 'string' ? val.scopeRef.trim() : '';
    if (val.scopeType === crm_goal_entity_1.CrmGoalScopeType.GLOBAL && ref.length > 0) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['scopeRef'],
            message: 'scopeRef não deve ser informado para scopeType GLOBAL',
        });
    }
    if ((val.scopeType === crm_goal_entity_1.CrmGoalScopeType.REGION ||
        val.scopeType === crm_goal_entity_1.CrmGoalScopeType.SEGMENT) &&
        ref.length === 0) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['scopeRef'],
            message: 'scopeRef é obrigatório para REGION e SEGMENT',
        });
    }
    if (val.scopeType === crm_goal_entity_1.CrmGoalScopeType.PRODUCT) {
        if (ref.length === 0) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ['scopeRef'],
                message: 'scopeRef é obrigatório para PRODUCT',
            });
        }
        else if (!UUID_RE.test(ref)) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ['scopeRef'],
                message: 'scopeRef deve ser um UUID válido para PRODUCT',
            });
        }
    }
};
exports.CreateCrmGoalSchema = CrmGoalBaseSchema.superRefine((val, ctx) => {
    if (val.periodStart > val.periodEnd) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['periodEnd'],
            message: 'periodEnd deve ser maior ou igual a periodStart',
        });
    }
    validateCrmGoalScope(val, ctx);
});
exports.UpdateCrmGoalSchema = CrmGoalBaseSchema.partial().superRefine((val, ctx) => {
    if (val.periodStart && val.periodEnd && val.periodStart > val.periodEnd) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['periodEnd'],
            message: 'periodEnd deve ser maior ou igual a periodStart',
        });
    }
    validateCrmGoalScope(val, ctx);
});
exports.UpdateCrmGoalPayloadSchema = zod_1.z.object({
    changes: exports.UpdateCrmGoalSchema,
    reason: zod_1.z.string().min(3),
});
exports.DeleteCrmGoalPayloadSchema = zod_1.z.object({
    reason: zod_1.z.string().min(3),
});
exports.ListCrmGoalsQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(20),
    metricKey: zod_1.z.nativeEnum(crm_goal_entity_1.CrmGoalMetricKey).optional(),
    isActive: zod_1.z.coerce.boolean().optional(),
});
exports.CrmGoalHistoryQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(20),
});
//# sourceMappingURL=crm-goals.schema.js.map