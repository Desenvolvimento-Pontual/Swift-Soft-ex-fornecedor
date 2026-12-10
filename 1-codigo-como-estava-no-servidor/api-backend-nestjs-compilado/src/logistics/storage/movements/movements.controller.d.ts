import { StorageClientService } from '../../../_common/storage-client/storage-client.service';
import { Request, Response } from 'express';
import { CreateStorageMovementDto, UpdateStorageMovementDocumentDto, StorageMovementPaginationDto, UploadStorageMovementDocumentDto, UpdateStorageMovementDto } from '../common/schemas';
import { StorageMovementsService } from './movements.service';
export declare class StorageMovementsController {
    private readonly movementsService;
    private readonly storage;
    constructor(movementsService: StorageMovementsService, storage: StorageClientService);
    create(body: CreateStorageMovementDto, requesterId: string): Promise<{
        message: string;
        data: {
            movement: import("./storage-movement.entity").StorageMovement;
            balance: import("../balances/storage-balance.entity").StorageBalance;
            requesterId: string;
        };
    }>;
    list(query: StorageMovementPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-movement.entity").StorageMovement[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    find(id: string, requesterId: string): Promise<{
        message: string;
        data: import("./storage-movement.entity").StorageMovement;
    }>;
    update(id: string, body: UpdateStorageMovementDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-movement.entity").StorageMovement;
    }>;
    uploadDocument(id: string, files: {
        file?: any[];
    }, body: UploadStorageMovementDocumentDto, requesterId: string, res: Response): Promise<{
        message: string;
        data: import("./storage-movement-document.entity").StorageMovementDocument;
    }>;
    listDocuments(id: string, requesterId: string): Promise<{
        message: string;
        data: {
            number: string;
            issuedAt: string;
            type: string;
            url: string;
            fileId: string;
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
            company?: import("../../../administration/company/company.entity").Company;
            movement?: import("./storage-movement.entity").StorageMovement;
        }[];
    }>;
    removeDocument(id: string, documentId: string, requesterId: string): Promise<{
        message: string;
    }>;
    updateDocument(id: string, documentId: string, body: UpdateStorageMovementDocumentDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-movement-document.entity").StorageMovementDocument;
    }>;
    previewDocument(id: string, documentId: string, requesterId: string, download: string | undefined, req: Request, res: Response): Promise<void | Response<any, Record<string, any>>>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
