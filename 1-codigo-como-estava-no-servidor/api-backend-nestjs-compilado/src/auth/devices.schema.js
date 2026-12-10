"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlacklistListDto = exports.WhitelistListDto = exports.blacklistListSchema = exports.whitelistListSchema = exports.baseDeviceListSchema = void 0;
const zod_1 = require("zod");
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.baseDeviceListSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    search: zod_1.z.string().optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.whitelistListSchema = exports.baseDeviceListSchema.extend({
    sortBy: zod_1.z
        .enum(['createdAt', 'lastSeen', 'userAgent', 'ipSubnet'])
        .default('lastSeen'),
});
exports.blacklistListSchema = exports.baseDeviceListSchema.extend({
    sortBy: zod_1.z.enum(['createdAt', 'userAgent', 'ipSubnet']).default('createdAt'),
});
class WhitelistListDto {
}
exports.WhitelistListDto = WhitelistListDto;
WhitelistListDto.schema = exports.whitelistListSchema;
class BlacklistListDto {
}
exports.BlacklistListDto = BlacklistListDto;
BlacklistListDto.schema = exports.blacklistListSchema;
//# sourceMappingURL=devices.schema.js.map