import { Company } from '../../../administration/company/company.entity';
import { StorageTank } from '../tanks/storage-tank.entity';
import { StorageMovement } from '../movements/storage-movement.entity';
import { StorageBalance } from '../balances/storage-balance.entity';
export declare enum StorageFacilityStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    BLOCKED = "blocked"
}
export declare class StorageFacility {
    id: string;
    companyId: string;
    code: string;
    name: string;
    city: string | null;
    state: string | null;
    status: StorageFacilityStatus;
    acceptableVarianceLiters20c: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    tanks?: StorageTank[];
    movements?: StorageMovement[];
    balances?: StorageBalance[];
}
