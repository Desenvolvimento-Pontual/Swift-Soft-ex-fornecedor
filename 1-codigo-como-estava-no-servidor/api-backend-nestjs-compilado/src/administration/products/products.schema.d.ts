import { z } from 'zod';
import { MeasurementUnit, PricingBasis, ProductCategory, ProductKind } from './product.entity';
export declare const measurementUnitSchema: z.ZodNativeEnum<typeof MeasurementUnit>;
export declare const productKindSchema: z.ZodNativeEnum<typeof ProductKind>;
export declare const productCategorySchema: z.ZodNativeEnum<typeof ProductCategory>;
export declare const pricingBasisSchema: z.ZodNativeEnum<typeof PricingBasis>;
export declare const createProductSchema: z.ZodEffects<z.ZodObject<{
    name: z.ZodString;
    code: z.ZodOptional<z.ZodString>;
    kind: z.ZodDefault<z.ZodNativeEnum<typeof ProductKind>>;
    category: z.ZodOptional<z.ZodNullable<z.ZodDefault<z.ZodNativeEnum<typeof ProductCategory>>>>;
    defaultUnit: z.ZodNativeEnum<typeof MeasurementUnit>;
    pricingBasis: z.ZodNativeEnum<typeof PricingBasis>;
    unitVolumeLiters: z.ZodOptional<z.ZodNumber>;
    gallonVolumeLiters: z.ZodOptional<z.ZodNumber>;
    costPrice: z.ZodNumber;
    salePrice: z.ZodNumber;
    isActive: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    code?: string;
    kind?: ProductKind;
    category?: ProductCategory;
    defaultUnit?: MeasurementUnit;
    pricingBasis?: PricingBasis;
    unitVolumeLiters?: number;
    gallonVolumeLiters?: number;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}, {
    name?: string;
    code?: string;
    kind?: ProductKind;
    category?: ProductCategory;
    defaultUnit?: MeasurementUnit;
    pricingBasis?: PricingBasis;
    unitVolumeLiters?: number;
    gallonVolumeLiters?: number;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}>, {
    name?: string;
    code?: string;
    kind?: ProductKind;
    category?: ProductCategory;
    defaultUnit?: MeasurementUnit;
    pricingBasis?: PricingBasis;
    unitVolumeLiters?: number;
    gallonVolumeLiters?: number;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}, {
    name?: string;
    code?: string;
    kind?: ProductKind;
    category?: ProductCategory;
    defaultUnit?: MeasurementUnit;
    pricingBasis?: PricingBasis;
    unitVolumeLiters?: number;
    gallonVolumeLiters?: number;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}>;
export declare const updateProductSchema: z.ZodEffects<z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    code: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    kind: z.ZodOptional<z.ZodDefault<z.ZodNativeEnum<typeof ProductKind>>>;
    category: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodDefault<z.ZodNativeEnum<typeof ProductCategory>>>>>;
    defaultUnit: z.ZodOptional<z.ZodNativeEnum<typeof MeasurementUnit>>;
    pricingBasis: z.ZodOptional<z.ZodNativeEnum<typeof PricingBasis>>;
    unitVolumeLiters: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    gallonVolumeLiters: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    costPrice: z.ZodOptional<z.ZodNumber>;
    salePrice: z.ZodOptional<z.ZodNumber>;
    isActive: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodBoolean>>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    code?: string;
    kind?: ProductKind;
    category?: ProductCategory;
    defaultUnit?: MeasurementUnit;
    pricingBasis?: PricingBasis;
    unitVolumeLiters?: number;
    gallonVolumeLiters?: number;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}, {
    name?: string;
    code?: string;
    kind?: ProductKind;
    category?: ProductCategory;
    defaultUnit?: MeasurementUnit;
    pricingBasis?: PricingBasis;
    unitVolumeLiters?: number;
    gallonVolumeLiters?: number;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}>, {
    name?: string;
    code?: string;
    kind?: ProductKind;
    category?: ProductCategory;
    defaultUnit?: MeasurementUnit;
    pricingBasis?: PricingBasis;
    unitVolumeLiters?: number;
    gallonVolumeLiters?: number;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}, {
    name?: string;
    code?: string;
    kind?: ProductKind;
    category?: ProductCategory;
    defaultUnit?: MeasurementUnit;
    pricingBasis?: PricingBasis;
    unitVolumeLiters?: number;
    gallonVolumeLiters?: number;
    costPrice?: number;
    salePrice?: number;
    isActive?: boolean;
}>;
export declare const productPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodNativeEnum<typeof ProductCategory>>;
    kind: z.ZodOptional<z.ZodNativeEnum<typeof ProductKind>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    kind?: ProductKind;
    category?: ProductCategory;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
}, {
    kind?: ProductKind;
    category?: ProductCategory;
    isActive?: boolean;
    search?: string;
    page?: unknown;
    limit?: unknown;
}>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductPaginationInput = z.infer<typeof productPaginationSchema>;
export declare class CreateProductDto {
    static schema: z.ZodEffects<z.ZodObject<{
        name: z.ZodString;
        code: z.ZodOptional<z.ZodString>;
        kind: z.ZodDefault<z.ZodNativeEnum<typeof ProductKind>>;
        category: z.ZodOptional<z.ZodNullable<z.ZodDefault<z.ZodNativeEnum<typeof ProductCategory>>>>;
        defaultUnit: z.ZodNativeEnum<typeof MeasurementUnit>;
        pricingBasis: z.ZodNativeEnum<typeof PricingBasis>;
        unitVolumeLiters: z.ZodOptional<z.ZodNumber>;
        gallonVolumeLiters: z.ZodOptional<z.ZodNumber>;
        costPrice: z.ZodNumber;
        salePrice: z.ZodNumber;
        isActive: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        code?: string;
        kind?: ProductKind;
        category?: ProductCategory;
        defaultUnit?: MeasurementUnit;
        pricingBasis?: PricingBasis;
        unitVolumeLiters?: number;
        gallonVolumeLiters?: number;
        costPrice?: number;
        salePrice?: number;
        isActive?: boolean;
    }, {
        name?: string;
        code?: string;
        kind?: ProductKind;
        category?: ProductCategory;
        defaultUnit?: MeasurementUnit;
        pricingBasis?: PricingBasis;
        unitVolumeLiters?: number;
        gallonVolumeLiters?: number;
        costPrice?: number;
        salePrice?: number;
        isActive?: boolean;
    }>, {
        name?: string;
        code?: string;
        kind?: ProductKind;
        category?: ProductCategory;
        defaultUnit?: MeasurementUnit;
        pricingBasis?: PricingBasis;
        unitVolumeLiters?: number;
        gallonVolumeLiters?: number;
        costPrice?: number;
        salePrice?: number;
        isActive?: boolean;
    }, {
        name?: string;
        code?: string;
        kind?: ProductKind;
        category?: ProductCategory;
        defaultUnit?: MeasurementUnit;
        pricingBasis?: PricingBasis;
        unitVolumeLiters?: number;
        gallonVolumeLiters?: number;
        costPrice?: number;
        salePrice?: number;
        isActive?: boolean;
    }>;
}
export declare class UpdateProductDto {
    static schema: z.ZodEffects<z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        code: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        kind: z.ZodOptional<z.ZodDefault<z.ZodNativeEnum<typeof ProductKind>>>;
        category: z.ZodOptional<z.ZodOptional<z.ZodNullable<z.ZodDefault<z.ZodNativeEnum<typeof ProductCategory>>>>>;
        defaultUnit: z.ZodOptional<z.ZodNativeEnum<typeof MeasurementUnit>>;
        pricingBasis: z.ZodOptional<z.ZodNativeEnum<typeof PricingBasis>>;
        unitVolumeLiters: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
        gallonVolumeLiters: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
        costPrice: z.ZodOptional<z.ZodNumber>;
        salePrice: z.ZodOptional<z.ZodNumber>;
        isActive: z.ZodOptional<z.ZodDefault<z.ZodOptional<z.ZodBoolean>>>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        code?: string;
        kind?: ProductKind;
        category?: ProductCategory;
        defaultUnit?: MeasurementUnit;
        pricingBasis?: PricingBasis;
        unitVolumeLiters?: number;
        gallonVolumeLiters?: number;
        costPrice?: number;
        salePrice?: number;
        isActive?: boolean;
    }, {
        name?: string;
        code?: string;
        kind?: ProductKind;
        category?: ProductCategory;
        defaultUnit?: MeasurementUnit;
        pricingBasis?: PricingBasis;
        unitVolumeLiters?: number;
        gallonVolumeLiters?: number;
        costPrice?: number;
        salePrice?: number;
        isActive?: boolean;
    }>, {
        name?: string;
        code?: string;
        kind?: ProductKind;
        category?: ProductCategory;
        defaultUnit?: MeasurementUnit;
        pricingBasis?: PricingBasis;
        unitVolumeLiters?: number;
        gallonVolumeLiters?: number;
        costPrice?: number;
        salePrice?: number;
        isActive?: boolean;
    }, {
        name?: string;
        code?: string;
        kind?: ProductKind;
        category?: ProductCategory;
        defaultUnit?: MeasurementUnit;
        pricingBasis?: PricingBasis;
        unitVolumeLiters?: number;
        gallonVolumeLiters?: number;
        costPrice?: number;
        salePrice?: number;
        isActive?: boolean;
    }>;
}
export declare class ProductPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        search: z.ZodOptional<z.ZodString>;
        category: z.ZodOptional<z.ZodNativeEnum<typeof ProductCategory>>;
        kind: z.ZodOptional<z.ZodNativeEnum<typeof ProductKind>>;
        isActive: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        kind?: ProductKind;
        category?: ProductCategory;
        isActive?: boolean;
        search?: string;
        page?: number;
        limit?: number;
    }, {
        kind?: ProductKind;
        category?: ProductCategory;
        isActive?: boolean;
        search?: string;
        page?: unknown;
        limit?: unknown;
    }>;
}
