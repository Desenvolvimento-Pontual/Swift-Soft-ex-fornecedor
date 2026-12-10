"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlocksHistoryListDto = exports.blocksHistoryListSchema = exports.BlocksListDto = exports.blocksListSchema = void 0;
const zod_1 = require("zod");
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
const baseListSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    search: zod_1.z.string().optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.blocksListSchema = baseListSchema.extend({
    sortBy: zod_1.z
        .enum(['blockedAt', 'until', 'email', 'userName'])
        .default('blockedAt'),
});
class BlocksListDto {
}
exports.BlocksListDto = BlocksListDto;
BlocksListDto.schema = exports.blocksListSchema;
exports.blocksHistoryListSchema = baseListSchema.extend({
    sortBy: zod_1.z.enum(['createdAt', 'action']).default('createdAt'),
});
class BlocksHistoryListDto {
}
exports.BlocksHistoryListDto = BlocksHistoryListDto;
BlocksHistoryListDto.schema = exports.blocksHistoryListSchema;
//# sourceMappingURL=blocks.schema.js.map