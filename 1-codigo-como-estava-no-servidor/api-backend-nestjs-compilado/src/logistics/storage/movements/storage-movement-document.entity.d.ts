import { Company } from '../../../administration/company/company.entity';
import { StorageMovement } from './storage-movement.entity';
export declare class StorageMovementDocument {
    id: string;
    companyId: string;
    movementId: string;
    documentType: string | null;
    documentReferenceId: string | null;
    documentUrl: string | null;
    documentNumber: string | null;
    issueDate: string | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    movement?: StorageMovement;
}
