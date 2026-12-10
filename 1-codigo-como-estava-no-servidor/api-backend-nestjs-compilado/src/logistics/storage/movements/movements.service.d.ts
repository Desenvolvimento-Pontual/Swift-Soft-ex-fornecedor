import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';
import { StorageMovement } from './storage-movement.entity';
import { StorageMovementDocument } from './storage-movement-document.entity';
import { StorageBalance } from '../balances/storage-balance.entity';
import { NegotiationStockPayload } from '../contracts/negotiation-stock.contract';
import { CreateMovementInput, MovementPaginationInput, UpdateMovementDocumentInput, UploadMovementDocumentInput, UpdateMovementInput } from '../common/schemas';
import { StorageAccessService } from '../common/access.service';
export declare class StorageMovementsService {
    private readonly access;
    private readonly i18n;
    private readonly movementRepo;
    private readonly movementDocumentRepo;
    private readonly balanceRepo;
    constructor(access: StorageAccessService, i18n: I18nService, movementRepo: Repository<StorageMovement>, movementDocumentRepo: Repository<StorageMovementDocument>, balanceRepo: Repository<StorageBalance>);
    private readonly transferTypes;
    private assertFacilityOperational;
    private assertTankOperational;
    private hasTransferCounterparty;
    private requiresLotCode;
    private movementRuleCheck;
    private resolveQuantityLiters20c;
    private resolveOriginalQuantity;
    private resolveOperationalQuantity;
    private recalculateBalanceAfterMovementDelete;
    private recalculateBalanceForScope;
    upsertAndApplyMovement(companyId: string, data: CreateMovementInput, quantityLiters20c: number, requesterId: string, externalManager?: Repository<StorageBalance>['manager']): Promise<{
        movement: StorageMovement;
        balance: StorageBalance;
        requesterId: string;
    }>;
    createMovement(data: CreateMovementInput, requesterId: string): Promise<{
        message: string;
        data: {
            movement: StorageMovement;
            balance: StorageBalance;
            requesterId: string;
        };
    }>;
    listMovements(query: MovementPaginationInput, requesterId: string): Promise<{
        message: string;
        data: StorageMovement[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findMovement(id: string, requesterId: string): Promise<{
        message: string;
        data: StorageMovement;
    }>;
    updateMovement(id: string, data: UpdateMovementInput, requesterId: string): Promise<{
        message: string;
        data: StorageMovement;
    }>;
    attachDocumentToMovement(movementId: string, data: UploadMovementDocumentInput & {
        sourceDocumentId: string;
        sourceDocumentUrl?: string | null;
    }, requesterId: string): Promise<{
        message: string;
        data: StorageMovementDocument;
    }>;
    attachOrReplaceDocumentFromUpload(movementId: string, data: UploadMovementDocumentInput & {
        sourceDocumentId: string;
        sourceDocumentUrl?: string | null;
    }, requesterId: string): Promise<{
        message: string;
        data: StorageMovementDocument;
    }>;
    listMovementDocuments(movementId: string, requesterId: string): Promise<{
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
            movement?: StorageMovement;
        }[];
    }>;
    removeMovementDocument(movementId: string, documentId: string, requesterId: string): Promise<{
        message: string;
    }>;
    updateMovementDocument(movementId: string, documentId: string, data: UpdateMovementDocumentInput, requesterId: string): Promise<{
        message: string;
        data: StorageMovementDocument;
    }>;
    getMovementDocumentForPreview(movementId: string, documentId: string, requesterId: string): Promise<StorageMovementDocument>;
    removeMovement(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    reserveForConcludedNegotiation(params: {
        negotiationId: string;
        stock: NegotiationStockPayload;
    }, requesterId: string): Promise<{
        message: string;
        data: {
            movement: StorageMovement;
            balance: StorageBalance;
            requesterId: string;
        };
    }>;
    releaseReservationForNegotiation(params: {
        negotiationId: string;
        stock: NegotiationStockPayload;
    }, requesterId: string): Promise<{
        message: string;
        data: {
            movement: StorageMovement;
            balance: StorageBalance;
            requesterId: string;
        };
    }>;
}
