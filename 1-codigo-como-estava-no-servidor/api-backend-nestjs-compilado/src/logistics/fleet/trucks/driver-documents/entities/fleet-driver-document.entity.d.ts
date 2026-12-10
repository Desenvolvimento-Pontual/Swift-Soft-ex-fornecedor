import { User } from '../../../../../administration/users/user.entity';
export declare enum DriverDocumentType {
    CNH = "cnh",
    COURSE = "course",
    OTHER = "other"
}
export declare class FleetDriverDocument {
    id: string;
    driverUserId: string;
    type: DriverDocumentType | null;
    title: string | null;
    documentNumber: string | null;
    issueDate: string | null;
    expirationDate: string | null;
    photoFileId: string | null;
    photoUrl: string | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    driver?: User;
}
