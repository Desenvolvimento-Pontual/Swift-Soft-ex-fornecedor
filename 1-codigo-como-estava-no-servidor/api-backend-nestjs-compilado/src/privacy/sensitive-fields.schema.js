"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SFPaginationDto = exports.UpdateSensitiveFieldDto = exports.CreateSensitiveFieldDto = exports.MapQueryDto = exports.mapQuerySchema = exports.sfPaginationSchema = exports.updateSensitiveFieldSchema = exports.createSensitiveFieldSchema = void 0;
const zod_1 = require("zod");
const users_schema_1 = require("../administration/users/users.schema");
exports.createSensitiveFieldSchema = zod_1.z.object({
    entity: zod_1.z.string().min(1),
    field: zod_1.z.string().min(1),
    moduleName: zod_1.z.string().optional().nullable(),
    label: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    readRule: zod_1.z.string().optional().nullable(),
    writeRule: zod_1.z.string().optional().nullable(),
    active: zod_1.z.boolean().default(true),
    companyId: zod_1.z.string().uuid().optional().nullable(),
});
exports.updateSensitiveFieldSchema = exports.createSensitiveFieldSchema.partial();
exports.sfPaginationSchema = users_schema_1.paginationSchema.extend({
    entity: zod_1.z.string().optional(),
    companyId: zod_1.z.string().uuid().optional(),
    active: zod_1.z.coerce.boolean().optional(),
    search: zod_1.z.string().optional(),
});
exports.mapQuerySchema = zod_1.z.object({
    entity: zod_1.z.string().min(1),
    companyId: zod_1.z.string().uuid().optional().nullable(),
});
class MapQueryDto {
}
exports.MapQueryDto = MapQueryDto;
MapQueryDto.schema = exports.mapQuerySchema;
class CreateSensitiveFieldDto {
}
exports.CreateSensitiveFieldDto = CreateSensitiveFieldDto;
CreateSensitiveFieldDto.schema = exports.createSensitiveFieldSchema;
class UpdateSensitiveFieldDto {
}
exports.UpdateSensitiveFieldDto = UpdateSensitiveFieldDto;
UpdateSensitiveFieldDto.schema = exports.updateSensitiveFieldSchema;
class SFPaginationDto {
}
exports.SFPaginationDto = SFPaginationDto;
SFPaginationDto.schema = exports.sfPaginationSchema;
//# sourceMappingURL=sensitive-fields.schema.js.map