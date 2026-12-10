"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeptPaginationDto = exports.UpdateDepartmentDto = exports.CreateDepartmentDto = exports.departmentPaginationSchema = exports.updateDepartmentSchema = exports.createDepartmentSchema = void 0;
const zod_1 = require("zod");
exports.createDepartmentSchema = zod_1.z.object({
    name: zod_1.z.preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' })),
    description: zod_1.z.preprocess((v) => (v === '' || v === undefined ? null : v), zod_1.z.string().nullable().optional()),
    signatureUserId: zod_1.z.preprocess((v) => (v === '' ? null : v), zod_1.z.string().uuid().nullable().optional()),
});
exports.updateDepartmentSchema = zod_1.z.object({
    name: zod_1.z
        .preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' }))
        .optional(),
    description: zod_1.z.preprocess((v) => (v === '' || v === undefined ? null : v), zod_1.z.string().nullable().optional()),
    signatureUserId: zod_1.z.preprocess((v) => (v === '' ? null : v), zod_1.z.string().uuid().nullable().optional()),
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.departmentPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    search: zod_1.z.string().optional(),
    sortBy: zod_1.z.enum(['name', 'createdAt']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class CreateDepartmentDto {
}
exports.CreateDepartmentDto = CreateDepartmentDto;
CreateDepartmentDto.schema = exports.createDepartmentSchema;
class UpdateDepartmentDto {
}
exports.UpdateDepartmentDto = UpdateDepartmentDto;
UpdateDepartmentDto.schema = exports.updateDepartmentSchema;
class DeptPaginationDto {
}
exports.DeptPaginationDto = DeptPaginationDto;
DeptPaginationDto.schema = exports.departmentPaginationSchema;
//# sourceMappingURL=departments.schema.js.map