import { z } from 'zod';
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
    password?: string;
}, {
    email?: string;
    password?: string;
}>;
export declare const refreshSchema: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export declare class LoginDto implements LoginInput {
    static schema: z.ZodObject<{
        email: z.ZodString;
        password: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        email?: string;
        password?: string;
    }, {
        email?: string;
        password?: string;
    }>;
    email: string;
    password: string;
}
export declare const forgotPasswordSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email?: string;
}, {
    email?: string;
}>;
export declare const resetPasswordSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, string, string>, string, string>;
}, "strip", z.ZodTypeAny, {
    password?: string;
    token?: string;
}, {
    password?: string;
    token?: string;
}>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export declare class ForgotPasswordDto implements ForgotPasswordInput {
    static schema: z.ZodObject<{
        email: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        email?: string;
    }, {
        email?: string;
    }>;
    email: string;
}
export declare class ResetPasswordDto implements ResetPasswordInput {
    static schema: z.ZodObject<{
        token: z.ZodString;
        password: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, string, string>, string, string>;
    }, "strip", z.ZodTypeAny, {
        password?: string;
        token?: string;
    }, {
        password?: string;
        token?: string;
    }>;
    token: string;
    password: string;
}
export declare class RefreshDto implements RefreshInput {
    static schema: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
}
export declare const changePasswordSchema: z.ZodEffects<z.ZodObject<{
    currentPassword: z.ZodString;
    newPassword: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, string, string>, string, string>;
}, "strip", z.ZodTypeAny, {
    currentPassword?: string;
    newPassword?: string;
}, {
    currentPassword?: string;
    newPassword?: string;
}>, {
    currentPassword?: string;
    newPassword?: string;
}, {
    currentPassword?: string;
    newPassword?: string;
}>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export declare class ChangePasswordDto implements ChangePasswordInput {
    static schema: z.ZodEffects<z.ZodObject<{
        currentPassword: z.ZodString;
        newPassword: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, string, string>, string, string>;
    }, "strip", z.ZodTypeAny, {
        currentPassword?: string;
        newPassword?: string;
    }, {
        currentPassword?: string;
        newPassword?: string;
    }>, {
        currentPassword?: string;
        newPassword?: string;
    }, {
        currentPassword?: string;
        newPassword?: string;
    }>;
    currentPassword: string;
    newPassword: string;
}
export declare const updateMeSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string, string>>>, string, unknown>;
    cpf: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    cnpj: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    birthdate: z.ZodEffects<z.ZodOptional<z.ZodUnion<[z.ZodDate, z.ZodNull]>>, Date, unknown>;
    postalCode: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    address: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    addressState: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    addressCity: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    addressNeighborhood: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    service: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    currentPassword: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    cpf?: string;
    cnpj?: string;
    birthdate?: Date;
    email?: string;
    phone?: string;
    postalCode?: string;
    address?: string;
    addressState?: string;
    addressCity?: string;
    addressNeighborhood?: string;
    service?: string;
    currentPassword?: string;
}, {
    name?: string;
    cpf?: unknown;
    cnpj?: unknown;
    birthdate?: unknown;
    email?: string;
    phone?: unknown;
    postalCode?: unknown;
    address?: unknown;
    addressState?: unknown;
    addressCity?: unknown;
    addressNeighborhood?: unknown;
    service?: unknown;
    currentPassword?: string;
}>;
export type UpdateMeInput = z.infer<typeof updateMeSchema>;
export declare class UpdateMeDto implements UpdateMeInput {
    static schema: z.ZodObject<{
        name: z.ZodString;
        email: z.ZodOptional<z.ZodString>;
        phone: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string, string>>>, string, unknown>;
        cpf: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        cnpj: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        birthdate: z.ZodEffects<z.ZodOptional<z.ZodUnion<[z.ZodDate, z.ZodNull]>>, Date, unknown>;
        postalCode: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        address: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        addressState: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        addressCity: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        addressNeighborhood: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        service: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        currentPassword: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        cpf?: string;
        cnpj?: string;
        birthdate?: Date;
        email?: string;
        phone?: string;
        postalCode?: string;
        address?: string;
        addressState?: string;
        addressCity?: string;
        addressNeighborhood?: string;
        service?: string;
        currentPassword?: string;
    }, {
        name?: string;
        cpf?: unknown;
        cnpj?: unknown;
        birthdate?: unknown;
        email?: string;
        phone?: unknown;
        postalCode?: unknown;
        address?: unknown;
        addressState?: unknown;
        addressCity?: unknown;
        addressNeighborhood?: unknown;
        service?: unknown;
        currentPassword?: string;
    }>;
    name: string;
    email?: string;
    phone?: string | null;
    cpf?: string | null;
    cnpj?: string | null;
    birthdate?: Date | null;
    postalCode?: string | null;
    address?: string | null;
    addressState?: string | null;
    addressCity?: string | null;
    addressNeighborhood?: string | null;
    service?: string | null;
    currentPassword?: string;
}
