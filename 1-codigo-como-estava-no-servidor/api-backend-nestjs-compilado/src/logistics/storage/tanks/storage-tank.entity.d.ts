import { Company } from '../../../administration/company/company.entity';
import { Product } from '../../../administration/products/product.entity';
import { StorageFacility } from '../facilities/storage-facility.entity';
import { StorageMovement } from '../movements/storage-movement.entity';
import { StorageBalance } from '../balances/storage-balance.entity';
export declare enum StorageTankStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    MAINTENANCE = "maintenance",
    BLOCKED = "blocked"
}
export declare class StorageTank {
    id: string;
    companyId: string;
    facilityId: string;
    defaultProductId: string | null;
    code: string;
    name: string;
    capacityLiters20c: string;
    status: StorageTankStatus;
    allowsMultiLot: boolean;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    facility?: StorageFacility;
    defaultProduct?: Product | null;
    movements?: StorageMovement[];
    balances?: StorageBalance[];
}
