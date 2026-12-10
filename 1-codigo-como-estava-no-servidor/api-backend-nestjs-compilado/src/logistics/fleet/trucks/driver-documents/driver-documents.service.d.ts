import { I18nService } from 'nestjs-i18n';
import { Request, Response } from 'express';
import { Repository } from 'typeorm';
import { User } from '../../../../administration/users/user.entity';
import { UserRule } from '../../../../administration/users/user-rule.entity';
import { StorageClientService } from '../../../../_common/storage-client/storage-client.service';
import { CreateDriverDocumentInput, DriverDocumentPaginationInput, UpdateDriverDocumentInput } from './driver-documents.schema';
import { FleetDriverDocument } from './entities/fleet-driver-document.entity';
export declare class DriverDocumentsService {
    private readonly driverDocRepo;
    private readonly userRepo;
    private readonly userRuleRepo;
    private readonly storage;
    private readonly i18n;
    private readonly DRIVER_RULE_NAME;
    constructor(driverDocRepo: Repository<FleetDriverDocument>, userRepo: Repository<User>, userRuleRepo: Repository<UserRule>, storage: StorageClientService, i18n: I18nService);
    private getLang;
    private requesterCompanyId;
    private ensureDriver;
    create(data: CreateDriverDocumentInput, file: any, requesterId: string): Promise<{
        message: string;
        data: FleetDriverDocument;
    }>;
    list(query: DriverDocumentPaginationInput, requesterId: string): Promise<{
        message: string;
        data: FleetDriverDocument[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    update(id: string, data: UpdateDriverDocumentInput, file: any, requesterId: string): Promise<{
        message: string;
        data: FleetDriverDocument;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    preview(id: string, requesterId: string, req: Request, res: Response, download?: string): Promise<void | Response<any, Record<string, any>>>;
}
