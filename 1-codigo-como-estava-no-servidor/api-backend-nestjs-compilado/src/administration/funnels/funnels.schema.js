"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FunnelPaginationSchema = exports.UpdateFunnelSchema = exports.CreateFunnelSchema = void 0;
const zod_1 = require("zod");
exports.CreateFunnelSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    description: zod_1.z.string().nullable().optional(),
    color: zod_1.z.string().nullable().optional(),
    team: zod_1.z.string().nullable().optional(),
});
exports.UpdateFunnelSchema = exports.CreateFunnelSchema.partial();
exports.FunnelPaginationSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(10),
    search: zod_1.z.string().optional(),
});
//# sourceMappingURL=funnels.schema.js.map