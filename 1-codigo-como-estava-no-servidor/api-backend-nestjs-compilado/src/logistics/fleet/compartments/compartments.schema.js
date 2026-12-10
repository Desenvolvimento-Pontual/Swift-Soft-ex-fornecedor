"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompartmentPaginationDto = exports.UpdateCompartmentDto = exports.CreateCompartmentDto = exports.compartmentPaginationSchema = exports.updateCompartmentSchema = exports.createCompartmentSchema = void 0;
const zod_1 = require("zod");
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v : String(v);
}, zod_1.z.string().nullable().optional());
const liters = zod_1.z.coerce.number().positive({
    message: 'validation.capacity.positive',
});
exports.createCompartmentSchema = zod_1.z.object({
    tankId: zod_1.z.string().uuid(),
    sequence: zod_1.z.coerce
        .number()
        .int()
        .min(1, { message: 'validation.sequence.min' }),
    name: zod_1.z.preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' })),
    capacityLiters: liters,
    description: nullableString,
});
exports.updateCompartmentSchema = zod_1.z.object({
    sequence: zod_1.z.coerce
        .number()
        .int()
        .min(1, { message: 'validation.sequence.min' })
        .optional(),
    name: zod_1.z
        .preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' }))
        .optional(),
    capacityLiters: liters.optional(),
    description: nullableString,
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.compartmentPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    tankId: zod_1.z.preprocess((v) => (v === undefined || v === null || v === '' ? undefined : String(v)), zod_1.z.string().uuid().optional()),
    sortBy: zod_1.z.enum(['sequence', 'name', 'createdAt']).default('sequence'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('asc'),
});
class CreateCompartmentDto {
}
exports.CreateCompartmentDto = CreateCompartmentDto;
CreateCompartmentDto.schema = exports.createCompartmentSchema;
class UpdateCompartmentDto {
}
exports.UpdateCompartmentDto = UpdateCompartmentDto;
UpdateCompartmentDto.schema = exports.updateCompartmentSchema;
class CompartmentPaginationDto {
}
exports.CompartmentPaginationDto = CompartmentPaginationDto;
CompartmentPaginationDto.schema = exports.compartmentPaginationSchema;
//# sourceMappingURL=compartments.schema.js.map