import { ProductsService } from './products.service';
import { CreateProductDto, ProductPaginationDto, UpdateProductDto } from './products.schema';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(body: CreateProductDto, requesterId: string): Promise<{
        message: string;
        data: {
            marginValue: number;
            marginPercent: number;
            litersPerDefaultUnit: number;
            id: string;
            companyId: string;
            code: string | null;
            name: string;
            kind: import("./product.entity").ProductKind;
            category: import("./product.entity").ProductCategory | null;
            allowedUnits: import("./product.entity").MeasurementUnit[];
            defaultUnit: import("./product.entity").MeasurementUnit;
            pricingBasis: import("./product.entity").PricingBasis;
            unitVolumeLiters: string | null;
            gallonVolumeLiters: string | null;
            costPrice: string;
            salePrice: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            company?: import("../company/company.entity").Company;
        };
    }>;
    findAll(query: ProductPaginationDto, requesterId: string): Promise<{
        message: string;
        data: {
            marginValue: number;
            marginPercent: number;
            litersPerDefaultUnit: number;
            id: string;
            companyId: string;
            code: string | null;
            name: string;
            kind: import("./product.entity").ProductKind;
            category: import("./product.entity").ProductCategory | null;
            allowedUnits: import("./product.entity").MeasurementUnit[];
            defaultUnit: import("./product.entity").MeasurementUnit;
            pricingBasis: import("./product.entity").PricingBasis;
            unitVolumeLiters: string | null;
            gallonVolumeLiters: string | null;
            costPrice: string;
            salePrice: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            company?: import("../company/company.entity").Company;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findOne(id: string, requesterId: string): Promise<{
        message: string;
        data: {
            marginValue: number;
            marginPercent: number;
            litersPerDefaultUnit: number;
            id: string;
            companyId: string;
            code: string | null;
            name: string;
            kind: import("./product.entity").ProductKind;
            category: import("./product.entity").ProductCategory | null;
            allowedUnits: import("./product.entity").MeasurementUnit[];
            defaultUnit: import("./product.entity").MeasurementUnit;
            pricingBasis: import("./product.entity").PricingBasis;
            unitVolumeLiters: string | null;
            gallonVolumeLiters: string | null;
            costPrice: string;
            salePrice: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            company?: import("../company/company.entity").Company;
        };
    }>;
    update(id: string, body: UpdateProductDto, requesterId: string): Promise<{
        message: string;
        data: {
            marginValue: number;
            marginPercent: number;
            litersPerDefaultUnit: number;
            id: string;
            companyId: string;
            code: string | null;
            name: string;
            kind: import("./product.entity").ProductKind;
            category: import("./product.entity").ProductCategory | null;
            allowedUnits: import("./product.entity").MeasurementUnit[];
            defaultUnit: import("./product.entity").MeasurementUnit;
            pricingBasis: import("./product.entity").PricingBasis;
            unitVolumeLiters: string | null;
            gallonVolumeLiters: string | null;
            costPrice: string;
            salePrice: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            company?: import("../company/company.entity").Company;
        };
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
