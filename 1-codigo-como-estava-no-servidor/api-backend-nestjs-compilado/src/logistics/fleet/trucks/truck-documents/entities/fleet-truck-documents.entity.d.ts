import { FleetTruck } from '../../entities/fleet_truck.entity';
export declare enum TruckDocumentStatus {
    VALID = "valid",
    EXPIRED = "expired",
    PENDING_REVIEW = "pending_review",
    INVALID = "invalid"
}
export declare class FleetTruckDocuments {
    id: string;
    truckId: string;
    documentNumber: string | null;
    issueDate: string;
    expirationDate: string | null;
    fileUrl: string | null;
    status: TruckDocumentStatus | null;
    statusReason: string | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    truck?: FleetTruck;
}
