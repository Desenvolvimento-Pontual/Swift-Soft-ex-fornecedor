"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateExtraRuleSchema = exports.addExtraRuleSchema = exports.paginationSchema = exports.updateUserSchema = exports.createUserSchema = void 0;
const zod_1 = require("zod");
exports.createUserSchema = zod_1.z.object({
    name: zod_1.z
        .string({ required_error: 'validation.name.required' })
        .min(1, { message: 'validation.name.required' }),
    email: zod_1.z
        .string({ required_error: 'validation.email.required' })
        .email({ message: 'validation.email.invalid_email' }),
    password: zod_1.z
        .string({ required_error: 'validation.password.required' })
        .min(8, { message: 'validation.password.min_length' })
        .refine((val) => /[A-Z]/.test(val), {
        message: 'validation.password.uppercase',
    })
        .refine((val) => /[a-z]/.test(val), {
        message: 'validation.password.lowercase',
    })
        .refine((val) => /[0-9]/.test(val), {
        message: 'validation.password.number',
    })
        .refine((val) => /[^A-Za-z0-9]/.test(val), {
        message: 'validation.password.special',
    }),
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
        if (digits.length === 10 || digits.length === 11) {
            return digits;
        }
        return val;
    }, zod_1.z
        .string({ required_error: 'validation.phone.required' })
        .refine((val) => /^\d{10,11}$/.test(val), {
        message: 'validation.phone.invalid',
    })
        .nullable()),
    cpf: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        if (val === null)
            return null;
        if (typeof val !== 'string')
            return val;
        const digits = val.replace(/\D/g, '');
        if (digits.length === 11) {
            return digits;
        }
        return val;
    }, zod_1.z
        .string({ required_error: 'validation.cpf.required' })
        .length(11, { message: 'validation.cpf.cpf_length' })
        .nullable()),
    birthdate: zod_1.z.coerce.date({
        invalid_type_error: 'validation.invalid_date',
    }),
    roleId: zod_1.z.string().uuid({ message: 'validation.roleId.required' }),
});
exports.updateUserSchema = zod_1.z.object({
    name: zod_1.z
        .string({ required_error: 'validation.name.required' })
        .min(1, { message: 'validation.name.required' })
        .optional(),
    email: zod_1.z
        .string({ required_error: 'validation.email.required' })
        .email({ message: 'validation.email.invalid_email' })
        .optional(),
    password: zod_1.z
        .string({ required_error: 'validation.password.required' })
        .min(8, { message: 'validation.password.min_length' })
        .refine((val) => /[A-Z]/.test(val), {
        message: 'validation.password.uppercase',
    })
        .refine((val) => /[a-z]/.test(val), {
        message: 'validation.password.lowercase',
    })
        .refine((val) => /[0-9]/.test(val), {
        message: 'validation.password.number',
    })
        .refine((val) => /[^A-Za-z0-9]/.test(val), {
        message: 'validation.password.special',
    })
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
        if (digits.length === 10 || digits.length === 11) {
            return digits;
        }
        return val;
    }, zod_1.z
        .string()
        .refine((val) => /^\d{10,11}$/.test(val), {
        message: 'validation.phone.invalid',
    })
        .nullable()
        .optional()),
    cpf: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        if (val === null)
            return null;
        if (typeof val !== 'string')
            return val;
        const digits = val.replace(/\D/g, '');
        if (digits.length === 11) {
            return digits;
        }
        return val;
    }, zod_1.z
        .string()
        .length(11, { message: 'validation.cpf.cpf_length' })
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
        if (digits.length === 14) {
            return digits;
        }
        return val;
    }, zod_1.z
        .string()
        .length(14, { message: 'validation.cnpj.cnpj_length' })
        .nullable()
        .optional()),
    birthdate: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        if (val === null)
            return null;
        return val;
    }, zod_1.z.union([zod_1.z.coerce.date(), zod_1.z.null()]).optional()),
    postalCode: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        if (val === null)
            return null;
        if (typeof val !== 'string')
            return val;
        const digits = val.replace(/\D/g, '');
        return digits;
    }, zod_1.z.string().nullable().optional()),
    address: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        return val;
    }, zod_1.z.string().nullable().optional()),
    addressState: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        return val;
    }, zod_1.z.string().nullable().optional()),
    addressCity: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        return val;
    }, zod_1.z.string().nullable().optional()),
    addressNeighborhood: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        return val;
    }, zod_1.z.string().nullable().optional()),
    service: zod_1.z.preprocess((val) => {
        if (val === '')
            return null;
        if (val === undefined)
            return undefined;
        return val;
    }, zod_1.z.string().nullable().optional()),
    roleId: zod_1.z.string().uuid().nullable().optional(),
});
const paginationNumber = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.paginationSchema = zod_1.z.object({
    page: paginationNumber(1, 9999, 1),
    limit: paginationNumber(1, 100, 10),
    search: zod_1.z.string().optional(),
    sortBy: zod_1.z.enum(['name', 'email', 'createdAt']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.addExtraRuleSchema = zod_1.z.object({
    ruleId: zod_1.z.string().uuid({ message: 'validation.ruleId.required' }),
    source: zod_1.z.enum(['manual', 'payment']).default('manual'),
    expiresAt: zod_1.z
        .preprocess((val) => {
        if (val === '' || val === null || val === undefined)
            return null;
        if (typeof val === 'string' || typeof val === 'number')
            return new Date(val);
        return val;
    }, zod_1.z.date().nullable().optional())
        .optional(),
});
exports.updateExtraRuleSchema = zod_1.z.object({
    source: zod_1.z.enum(['manual', 'payment']).optional(),
    expiresAt: zod_1.z
        .preprocess((val) => {
        if (val === '' || val === null || val === undefined)
            return null;
        if (typeof val === 'string' || typeof val === 'number')
            return new Date(val);
        return val;
    }, zod_1.z.date().nullable().optional())
        .optional(),
});
//# sourceMappingURL=users.schema.js.map