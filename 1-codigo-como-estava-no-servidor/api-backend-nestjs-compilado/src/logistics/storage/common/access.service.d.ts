import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';
import { MeasurementUnit, Product } from '../../../administration/products/product.entity';
import { User } from '../../../administration/users/user.entity';
import { StorageBalance } from '../balances/storage-balance.entity';
import { StorageFacility } from '../facilities/storage-facility.entity';
import { StorageTank } from '../tanks/storage-tank.entity';
export declare class StorageAccessService {
    readonly facilityRepo: Repository<StorageFacility>;
    readonly tankRepo: Repository<StorageTank>;
    readonly balanceRepo: Repository<StorageBalance>;
    readonly userRepo: Repository<User>;
    readonly productRepo: Repository<Product>;
    private readonly i18n;
    constructor(facilityRepo: Repository<StorageFacility>, tankRepo: Repository<StorageTank>, balanceRepo: Repository<StorageBalance>, userRepo: Repository<User>, productRepo: Repository<Product>, i18n: I18nService);
    getLang(): string;
    requesterCompanyId(requesterId: string): Promise<string>;
    mustCompanyId(requesterId: string, lang?: string): Promise<string>;
    assertFacility(companyId: string, facilityId: string): Promise<StorageFacility>;
    assertTank(companyId: string, tankId: string): Promise<StorageTank>;
    assertProduct(companyId: string, productId: string): Promise<Product>;
    toNum(v: string | null | undefined): number;
    convertLitersToUnitQuantity(product: Product, liters: number): number;
    convertUnitQuantityToLiters(product: Product, quantity: number, unit?: MeasurementUnit | null): number;
    syncBalanceNumbers(balance: StorageBalance): void;
}
