import { Company } from '../../../administration/company/company.entity';
import { MeasurementUnit, Product } from '../../../administration/products/product.entity';
import { StorageFacility } from '../facilities/storage-facility.entity';
import { StorageTank } from '../tanks/storage-tank.entity';
export declare class StorageMovement {
    id: string;
    companyId: string;
    facilityId: string;
    tankId: string | null;
    productId: string;
    movementType: StorageMovementType;
    direction: StorageMovementDirection;
    quantityLiters20c: string | null;
    quantityValue: string | null;
    measurementUnit: MeasurementUnit | null;
    lotCode: string | null;
    orderReferenceId: string | null;
    relatedMovementId: string | null;
    counterpartyFacilityId: string | null;
    counterpartyTankId: string | null;
    notes: string | null;
    occurredAt: Date;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    facility?: StorageFacility;
    tank?: StorageTank | null;
    relatedMovement?: StorageMovement | null;
    product?: Product;
}
export declare enum StorageMovementType {
    RECEIPT = "receipt",
    ISSUE = "issue",
    TRANSFER_IN = "transfer_in",
    TRANSFER_OUT = "transfer_out",
    RESERVATION = "reservation",
    RESERVATION_RELEASE = "reservation_release",
    RECONCILIATION_ADJUSTMENT = "reconciliation_adjustment"
}
export declare enum StorageMovementDirection {
    IN = "in",
    OUT = "out"
}
