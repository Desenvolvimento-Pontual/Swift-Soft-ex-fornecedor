"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SummaryAiUsageQueryDto = exports.SummaryAiUsageQuerySchema = exports.ListAiUsageQueryDto = exports.ListAiUsageQuerySchema = exports.AiUsageRecordSchema = void 0;
const zod_1 = require("zod");
exports.AiUsageRecordSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    kind: zod_1.z.string().min(1),
    model: zod_1.z.string().min(1),
    userId: zod_1.z.string().optional(),
    userName: zod_1.z.string().optional(),
    requestId: zod_1.z.string().optional(),
    callName: zod_1.z.string().optional(),
    promptTokens: zod_1.z.number().int().nonnegative().optional(),
    completionTokens: zod_1.z.number().int().nonnegative().optional(),
    cachedTokens: zod_1.z.number().int().nonnegative().optional(),
    totalTokens: zod_1.z.number().int().nonnegative().optional(),
    createdAt: zod_1.z.string().min(1),
});
exports.ListAiUsageQuerySchema = zod_1.z.object({
    model: zod_1.z.string().optional(),
    userId: zod_1.z.string().optional(),
    kind: zod_1.z.string().optional(),
    limit: zod_1.z.coerce.number().int().min(1).max(500).optional(),
    offset: zod_1.z.coerce.number().int().min(0).optional(),
    from: zod_1.z.string().optional(),
    to: zod_1.z.string().optional(),
    order: zod_1.z.enum(['asc', 'desc']).optional(),
});
class ListAiUsageQueryDto {
}
exports.ListAiUsageQueryDto = ListAiUsageQueryDto;
ListAiUsageQueryDto.schema = exports.ListAiUsageQuerySchema;
exports.SummaryAiUsageQuerySchema = zod_1.z.object({
    model: zod_1.z.string().optional(),
    userId: zod_1.z.string().optional(),
    kind: zod_1.z.string().optional(),
    topUsers: zod_1.z.coerce.number().int().min(1).max(50).optional(),
    topModels: zod_1.z.coerce.number().int().min(1).max(50).optional(),
});
class SummaryAiUsageQueryDto {
}
exports.SummaryAiUsageQueryDto = SummaryAiUsageQueryDto;
SummaryAiUsageQueryDto.schema = exports.SummaryAiUsageQuerySchema;
//# sourceMappingURL=ai-usage.schema.js.map