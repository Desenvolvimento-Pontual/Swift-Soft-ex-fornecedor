import { I18nService } from 'nestjs-i18n';
import { Request, Response } from 'express';
import { Repository } from 'typeorm';
import { User } from '../../../../administration/users/user.entity';
import { StorageClientService } from '../../../../_common/storage-client/storage-client.service';
import { FleetTruck } from '../entities/fleet_truck.entity';
import { CreateTruckDocumentInput, TruckDocumentPaginationInput, UpdateTruckDocumentInput } from './truck-documents.schema';
import { FleetTruckDocuments } from './entities/fleet-truck-documents.entity';
export declare class TruckDocumentsService {
    private readonly truckDocumentRepo;
    private readonly truckRepo;
    private readonly userRepo;
    private readonly storage;
    private readonly i18n;
    constructor(truckDocumentRepo: Repository<FleetTruckDocuments>, truckRepo: Repository<FleetTruck>, userRepo: Repository<User>, storage: StorageClientService, i18n: I18nService);
    private getLang;
    private requesterCompanyId;
    private assertTruckInCompany;
    private statusRequiresReason;
    private toDateOnly;
    private resolveStatusByExpiration;
    private validateBusinessRules;
    create(data: CreateTruckDocumentInput, file: any, requesterId: string): Promise<{
        message: string;
        data: FleetTruckDocuments;
    }>;
    list(query: TruckDocumentPaginationInput, requesterId: string): Promise<{
        message: string;
        data: FleetTruckDocuments[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findOne(id: string, requesterId: string): Promise<{
        message: string;
        data: FleetTruckDocuments;
    }>;
    update(id: string, data: UpdateTruckDocumentInput, file: any, requesterId: string): Promise<{
        message: string;
        data: FleetTruckDocuments;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    preview(id: string, requesterId: string, req: Request, res: Response, download?: string): Promise<void | Response<any, Record<string, any>>>;
}
