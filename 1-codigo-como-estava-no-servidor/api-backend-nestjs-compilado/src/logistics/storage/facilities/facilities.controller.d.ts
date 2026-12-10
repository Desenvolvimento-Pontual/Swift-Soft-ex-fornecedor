import { CreateFacilityDto, FacilityPaginationDto, UpdateFacilityDto } from '../common/schemas';
import { StorageFacilitiesService } from './facilities.service';
export declare class StorageFacilitiesController {
    private readonly facilitiesService;
    constructor(facilitiesService: StorageFacilitiesService);
    create(body: CreateFacilityDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-facility.entity").StorageFacility;
    }>;
    list(query: FacilityPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-facility.entity").StorageFacility[];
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
        data: import("./storage-facility.entity").StorageFacility;
    }>;
    update(id: string, body: UpdateFacilityDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-facility.entity").StorageFacility;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
