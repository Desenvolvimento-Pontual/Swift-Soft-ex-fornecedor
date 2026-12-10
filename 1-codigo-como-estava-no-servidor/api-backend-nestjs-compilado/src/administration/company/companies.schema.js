"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCompanyDto = exports.updateCompanySchema = void 0;
const zod_1 = require("zod");
exports.updateCompanySchema = zod_1.z.object({
    name: zod_1.z.string().min(1, { message: 'validation.name.required' }).optional(),
    tradeName: zod_1.z.string().optional(),
    signatureUserId: zod_1.z.preprocess((v) => (v === '' ? null : v), zod_1.z.string().uuid().nullable().optional()),
    website: zod_1.z
        .string()
        .url({ message: 'validation.website.invalid_url' })
        .optional(),
    phone: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        if (val === null)
            return null;
        if (typeof val !== 'string')
            return val;
        const digits = val.replace(/\D/g, '');
        if (digits.length >= 10 && digits.length <= 11)
            return digits;
        return val;
    }, zod_1.z
        .string()
        .refine((v) => /^\d{10,11}$/.test(v), {
        message: 'validation.phone.invalid',
    })
        .nullable()
        .optional()),
    cnpj: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        if (val === null)
            return null;
        if (typeof val !== 'string')
            return val;
        const digits = val.replace(/\D/g, '');
        if (digits.length === 14)
            return digits;
        return val;
    }, zod_1.z
        .string()
        .length(14, { message: 'validation.cnpj.cnpj_length' })
        .nullable()
        .optional()),
});
class UpdateCompanyDto {
}
exports.UpdateCompanyDto = UpdateCompanyDto;
UpdateCompanyDto.schema = exports.updateCompanySchema;
//# sourceMappingURL=companies.schema.js.map