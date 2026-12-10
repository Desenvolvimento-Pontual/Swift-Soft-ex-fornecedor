"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductPaginationDto = exports.UpdateProductDto = exports.CreateProductDto = exports.productPaginationSchema = exports.updateProductSchema = exports.createProductSchema = exports.pricingBasisSchema = exports.productCategorySchema = exports.productKindSchema = exports.measurementUnitSchema = void 0;
const zod_1 = require("zod");
const product_entity_1 = require("./product.entity");
exports.measurementUnitSchema = zod_1.z.nativeEnum(product_entity_1.MeasurementUnit);
exports.productKindSchema = zod_1.z.nativeEnum(product_entity_1.ProductKind);
exports.productCategorySchema = zod_1.z.nativeEnum(product_entity_1.ProductCategory);
exports.pricingBasisSchema = zod_1.z.nativeEnum(product_entity_1.PricingBasis);
const createProductBaseSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, { message: 'validation.name.required' }),
    code: zod_1.z.string().optional(),
    kind: exports.productKindSchema.default(product_entity_1.ProductKind.PRODUCT),
    category: exports.productCategorySchema
        .default(product_entity_1.ProductCategory.GENERIC)
        .nullable()
        .optional(),
    defaultUnit: exports.measurementUnitSchema,
    pricingBasis: exports.pricingBasisSchema,
    unitVolumeLiters: zod_1.z.coerce.number().positive().optional(),
    gallonVolumeLiters: zod_1.z.coerce.number().positive().optional(),
    costPrice: zod_1.z.coerce.number().nonnegative(),
    salePrice: zod_1.z.coerce.number().nonnegative(),
    isActive: zod_1.z.boolean().optional().default(true),
});
exports.createProductSchema = createProductBaseSchema.superRefine((data, ctx) => {
    if (data.kind === product_entity_1.ProductKind.SERVICE) {
        if (data.defaultUnit !== product_entity_1.MeasurementUnit.UNIDADE) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ['defaultUnit'],
                message: 'products.validation.service_unit_only',
            });
        }
        if (data.pricingBasis !== product_entity_1.PricingBasis.PER_UNIT) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ['pricingBasis'],
                message: 'products.validation.service_per_unit_only',
            });
        }
    }
    if (data.kind === product_entity_1.ProductKind.PRODUCT) {
        const cat = data.category ?? product_entity_1.ProductCategory.GENERIC;
        if (cat === product_entity_1.ProductCategory.GASOLINA) {
            if (data.defaultUnit !== product_entity_1.MeasurementUnit.LITRO) {
                ctx.addIssue({
                    code: zod_1.z.ZodIssueCode.custom,
                    path: ['defaultUnit'],
                    message: 'products.validation.gasoline_liters_only',
                });
            }
        }
        if (cat === product_entity_1.ProductCategory.DIESEL_S10 ||
            cat === product_entity_1.ProductCategory.DIESEL_S50 ||
            cat === product_entity_1.ProductCategory.ARLA) {
            if (![
                product_entity_1.MeasurementUnit.LITRO,
                product_entity_1.MeasurementUnit.UNIDADE,
                product_entity_1.MeasurementUnit.GALAO,
            ].includes(data.defaultUnit)) {
                ctx.addIssue({
                    code: zod_1.z.ZodIssueCode.custom,
                    path: ['defaultUnit'],
                    message: 'products.validation.diesel_arla_units',
                });
            }
        }
    }
    if (data.pricingBasis === product_entity_1.PricingBasis.PER_LITER) {
        if (data.defaultUnit === product_entity_1.MeasurementUnit.UNIDADE) {
            if (!data.unitVolumeLiters || data.unitVolumeLiters <= 0) {
                ctx.addIssue({
                    code: zod_1.z.ZodIssueCode.custom,
                    path: ['unitVolumeLiters'],
                    message: 'products.validation.per_liter_requires_unit_liters',
                });
            }
        }
        if (data.defaultUnit === product_entity_1.MeasurementUnit.GALAO) {
            if (!data.gallonVolumeLiters || data.gallonVolumeLiters <= 0) {
                ctx.addIssue({
                    code: zod_1.z.ZodIssueCode.custom,
                    path: ['gallonVolumeLiters'],
                    message: 'products.validation.per_liter_requires_gallon_liters',
                });
            }
        }
    }
});
exports.updateProductSchema = createProductBaseSchema
    .partial()
    .superRefine((data, ctx) => {
    if (data.kind === product_entity_1.ProductKind.SERVICE) {
        if (data.defaultUnit && data.defaultUnit !== product_entity_1.MeasurementUnit.UNIDADE) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ['defaultUnit'],
                message: 'products.validation.service_unit_only',
            });
        }
        if (data.pricingBasis && data.pricingBasis !== product_entity_1.PricingBasis.PER_UNIT) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ['pricingBasis'],
                message: 'products.validation.service_per_unit_only',
            });
        }
    }
    if (data.pricingBasis === product_entity_1.PricingBasis.PER_LITER && data.defaultUnit) {
        if (data.defaultUnit === product_entity_1.MeasurementUnit.UNIDADE) {
            if (!data.unitVolumeLiters || data.unitVolumeLiters <= 0) {
                ctx.addIssue({
                    code: zod_1.z.ZodIssueCode.custom,
                    path: ['unitVolumeLiters'],
                    message: 'products.validation.per_liter_requires_unit_liters',
                });
            }
        }
        if (data.defaultUnit === product_entity_1.MeasurementUnit.GALAO) {
            if (!data.gallonVolumeLiters || data.gallonVolumeLiters <= 0) {
                ctx.addIssue({
                    code: zod_1.z.ZodIssueCode.custom,
                    path: ['gallonVolumeLiters'],
                    message: 'products.validation.per_liter_requires_gallon_liters',
                });
            }
        }
    }
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.productPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    search: zod_1.z.string().optional(),
    category: exports.productCategorySchema.optional(),
    kind: exports.productKindSchema.optional(),
    isActive: zod_1.z.coerce.boolean().optional(),
});
class CreateProductDto {
}
exports.CreateProductDto = CreateProductDto;
CreateProductDto.schema = exports.createProductSchema;
class UpdateProductDto {
}
exports.UpdateProductDto = UpdateProductDto;
UpdateProductDto.schema = exports.updateProductSchema;
class ProductPaginationDto {
}
exports.ProductPaginationDto = ProductPaginationDto;
ProductPaginationDto.schema = exports.productPaginationSchema;
//# sourceMappingURL=products.schema.js.map