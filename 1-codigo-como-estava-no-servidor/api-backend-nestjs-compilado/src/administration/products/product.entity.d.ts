import { Company } from '../company/company.entity';
export declare enum ProductKind {
    PRODUCT = "PRODUCT",
    SERVICE = "SERVICE"
}
export declare enum ProductCategory {
    GENERIC = "GENERIC",
    GASOLINA = "GASOLINA",
    DIESEL_S10 = "DIESEL_S10",
    DIESEL_S50 = "DIESEL_S50",
    ARLA = "ARLA"
}
export declare enum MeasurementUnit {
    LITRO = "LITRO",
    UNIDADE = "UNIDADE",
    GALAO = "GALAO"
}
export declare enum PricingBasis {
    PER_LITER = "PER_LITER",
    PER_UNIT = "PER_UNIT"
}
export declare class Product {
    id: string;
    companyId: string;
    code: string | null;
    name: string;
    kind: ProductKind;
    category: ProductCategory | null;
    allowedUnits: MeasurementUnit[];
    defaultUnit: MeasurementUnit;
    pricingBasis: PricingBasis;
    unitVolumeLiters: string | null;
    gallonVolumeLiters: string | null;
    costPrice: string;
    salePrice: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
}
