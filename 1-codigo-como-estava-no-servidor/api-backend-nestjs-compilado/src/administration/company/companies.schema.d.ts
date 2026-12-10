import { z } from 'zod';
export declare const updateCompanySchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    tradeName: z.ZodOptional<z.ZodString>;
    signatureUserId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    website: z.ZodOptional<z.ZodString>;
    phone: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string, string>>>, string, unknown>;
    cnpj: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    cnpj?: string;
    phone?: string;
    signatureUserId?: string;
    tradeName?: string;
    website?: string;
}, {
    name?: string;
    cnpj?: unknown;
    phone?: unknown;
    signatureUserId?: unknown;
    tradeName?: string;
    website?: string;
}>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export declare class UpdateCompanyDto {
    static schema: z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        tradeName: z.ZodOptional<z.ZodString>;
        signatureUserId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        website: z.ZodOptional<z.ZodString>;
        phone: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodEffects<z.ZodString, string, string>>>, string, unknown>;
        cnpj: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        cnpj?: string;
        phone?: string;
        signatureUserId?: string;
        tradeName?: string;
        website?: string;
    }, {
        name?: string;
        cnpj?: unknown;
        phone?: unknown;
        signatureUserId?: unknown;
        tradeName?: string;
        website?: string;
    }>;
}
