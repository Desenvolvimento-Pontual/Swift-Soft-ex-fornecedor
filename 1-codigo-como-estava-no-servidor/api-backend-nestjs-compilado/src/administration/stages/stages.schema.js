"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StagePaginationSchema = exports.UpdateStageSchema = exports.CreateStageSchema = void 0;
const zod_1 = require("zod");
exports.CreateStageSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    description: zod_1.z.string().nullable().optional(),
    color: zod_1.z.string().nullable().optional(),
    order: zod_1.z.coerce.number().int().min(0).default(0),
    funnelId: zod_1.z.string().uuid().nullable().optional(),
});
exports.UpdateStageSchema = exports.CreateStageSchema.partial();
exports.StagePaginationSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(10),
    search: zod_1.z.string().optional(),
    funnelId: zod_1.z.string().uuid().optional(),
});
//# sourceMappingURL=stages.schema.js.map