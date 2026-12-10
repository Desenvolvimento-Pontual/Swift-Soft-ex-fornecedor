"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateMeDto = exports.updateMeSchema = exports.ChangePasswordDto = exports.changePasswordSchema = exports.RefreshDto = exports.ResetPasswordDto = exports.ForgotPasswordDto = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.LoginDto = exports.refreshSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email({ message: 'validation.email.invalid_email' }),
    password: zod_1.z.string().min(1, { message: 'validation.password.required' }),
});
exports.refreshSchema = zod_1.z.object({});
class LoginDto {
}
exports.LoginDto = LoginDto;
LoginDto.schema = exports.loginSchema;
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email({ message: 'validation.email.invalid_email' }),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1),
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
});
class ForgotPasswordDto {
}
exports.ForgotPasswordDto = ForgotPasswordDto;
ForgotPasswordDto.schema = exports.forgotPasswordSchema;
class ResetPasswordDto {
}
exports.ResetPasswordDto = ResetPasswordDto;
ResetPasswordDto.schema = exports.resetPasswordSchema;
class RefreshDto {
}
exports.RefreshDto = RefreshDto;
RefreshDto.schema = exports.refreshSchema;
exports.changePasswordSchema = zod_1.z
    .object({
    currentPassword: zod_1.z
        .string()
        .min(1, { message: 'validation.password.required' }),
    newPassword: zod_1.z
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
})
    .superRefine((data, ctx) => {
    if (data.currentPassword &&
        data.newPassword &&
        data.currentPassword === data.newPassword) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['newPassword'],
            message: 'validation.password.must_differ',
        });
    }
});
class ChangePasswordDto {
}
exports.ChangePasswordDto = ChangePasswordDto;
ChangePasswordDto.schema = exports.changePasswordSchema;
exports.updateMeSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, { message: 'validation.name.required' }),
    email: zod_1.z
        .string()
        .email({ message: 'validation.email.invalid_email' })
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
    currentPassword: zod_1.z
        .string()
        .min(1, { message: 'validation.password.required' })
        .optional(),
});
class UpdateMeDto {
}
exports.UpdateMeDto = UpdateMeDto;
UpdateMeDto.schema = exports.updateMeSchema;
//# sourceMappingURL=auth.schema.js.map