"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RolePaginationDto = exports.UpdateRoleDto = exports.CreateRoleDto = exports.rolePaginationSchema = exports.updateRoleSchema = exports.createRoleSchema = void 0;
const zod_1 = require("zod");
exports.createRoleSchema = zod_1.z.object({
    name: zod_1.z.preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' })),
    description: zod_1.z.preprocess((v) => (v === '' || v === undefined ? null : v), zod_1.z.string().nullable().optional()),
});
exports.updateRoleSchema = zod_1.z.object({
    name: zod_1.z
        .preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' }))
        .optional(),
    description: zod_1.z.preprocess((v) => (v === '' || v === undefined ? null : v), zod_1.z.string().nullable().optional()),
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.rolePaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    search: zod_1.z.string().optional(),
    sortBy: zod_1.z.enum(['name', 'createdAt']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class CreateRoleDto {
}
exports.CreateRoleDto = CreateRoleDto;
CreateRoleDto.schema = exports.createRoleSchema;
class UpdateRoleDto {
}
exports.UpdateRoleDto = UpdateRoleDto;
UpdateRoleDto.schema = exports.updateRoleSchema;
class RolePaginationDto {
}
exports.RolePaginationDto = RolePaginationDto;
RolePaginationDto.schema = exports.rolePaginationSchema;
//# sourceMappingURL=roles.schema.js.map