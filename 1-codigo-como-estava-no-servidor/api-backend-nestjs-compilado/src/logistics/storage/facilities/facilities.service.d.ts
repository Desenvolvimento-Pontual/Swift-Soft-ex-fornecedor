import { CreateFacilityInput, FacilityPaginationInput, UpdateFacilityInput } from '../common/schemas';
import { StorageFacility } from './storage-facility.entity';
import { StorageAccessService } from '../common/access.service';
import { I18nService } from 'nestjs-i18n';
export declare class StorageFacilitiesService {
    private readonly access;
    private readonly i18n;
    constructor(access: StorageAccessService, i18n: I18nService);
    createFacility(data: CreateFacilityInput, requesterId: string): Promise<{
        message: string;
        data: StorageFacility;
    }>;
    listFacilities(query: FacilityPaginationInput, requesterId: string): Promise<{
        message: string;
        data: StorageFacility[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findFacility(id: string, requesterId: string): Promise<{
        message: string;
        data: StorageFacility;
    }>;
    updateFacility(id: string, data: UpdateFacilityInput, requesterId: string): Promise<{
        message: string;
        data: StorageFacility;
    }>;
    removeFacility(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
