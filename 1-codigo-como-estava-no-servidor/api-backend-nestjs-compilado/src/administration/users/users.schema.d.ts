import { z } from 'zod';
export declare const createUserSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, string, string>, string, string>;
    phone: z.ZodEffects<z.ZodNullable<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
    cpf: z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>;
    birthdate: z.ZodDate;
    roleId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name?: string;
    roleId?: string;
    cpf?: string;
    birthdate?: Date;
    email?: string;
    password?: string;
    phone?: string;
}, {
    name?: string;
    roleId?: string;
    cpf?: unknown;
    birthdate?: Date;
    email?: string;
    password?: string;
    phone?: unknown;
}>;
export declare const updateUserSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    password: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, string, string>, string, string>>;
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
    roleId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    roleId?: string;
    cpf?: string;
    cnpj?: string;
    birthdate?: Date;
    email?: string;
    password?: string;
    phone?: string;
    postalCode?: string;
    address?: string;
    addressState?: string;
    addressCity?: string;
    addressNeighborhood?: string;
    service?: string;
}, {
    name?: string;
    roleId?: string;
    cpf?: unknown;
    cnpj?: unknown;
    birthdate?: unknown;
    email?: string;
    password?: string;
    phone?: unknown;
    postalCode?: unknown;
    address?: unknown;
    addressState?: unknown;
    addressCity?: unknown;
    addressNeighborhood?: unknown;
    service?: unknown;
}>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "email", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "email";
    sortOrder?: "asc" | "desc";
}, {
    search?: string;
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "createdAt" | "email";
    sortOrder?: "asc" | "desc";
}>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export declare const addExtraRuleSchema: z.ZodObject<{
    ruleId: z.ZodString;
    source: z.ZodDefault<z.ZodEnum<["manual", "payment"]>>;
    expiresAt: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodDate>>, Date, unknown>>;
}, "strip", z.ZodTypeAny, {
    ruleId?: string;
    source?: "manual" | "payment";
    expiresAt?: Date;
}, {
    ruleId?: string;
    source?: "manual" | "payment";
    expiresAt?: unknown;
}>;
export declare const updateExtraRuleSchema: z.ZodObject<{
    source: z.ZodOptional<z.ZodEnum<["manual", "payment"]>>;
    expiresAt: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodDate>>, Date, unknown>>;
}, "strip", z.ZodTypeAny, {
    source?: "manual" | "payment";
    expiresAt?: Date;
}, {
    source?: "manual" | "payment";
    expiresAt?: unknown;
}>;
export type AddExtraRuleInput = z.infer<typeof addExtraRuleSchema>;
export type UpdateExtraRuleInput = z.infer<typeof updateExtraRuleSchema>;
