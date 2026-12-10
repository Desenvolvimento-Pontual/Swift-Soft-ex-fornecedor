"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RulesListDto = exports.CreateRuleDto = exports.rulesListSchema = exports.createRuleSchema = void 0;
const zod_1 = require("zod");
exports.createRuleSchema = zod_1.z.object({
    name: zod_1.z.preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' })),
    description: zod_1.z.preprocess((v) => (v === '' || v === undefined ? null : v), zod_1.z.string().nullable().optional()),
});
exports.rulesListSchema = zod_1.z.object({
    search: zod_1.z.string().optional(),
    module: zod_1.z.string().optional(),
    flat: zod_1.z.coerce.boolean().default(false),
});
class CreateRuleDto {
}
exports.CreateRuleDto = CreateRuleDto;
CreateRuleDto.schema = exports.createRuleSchema;
class RulesListDto {
}
exports.RulesListDto = RulesListDto;
RulesListDto.schema = exports.rulesListSchema;
//# sourceMappingURL=rules.schema.js.map