import { CreateStorageTankDto, StorageTankPaginationDto, UpdateStorageTankDto } from '../common/schemas';
import { StorageTanksService } from './tanks.service';
export declare class StorageTanksController {
    private readonly tanksService;
    constructor(tanksService: StorageTanksService);
    create(body: CreateStorageTankDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-tank.entity").StorageTank;
    }>;
    list(query: StorageTankPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-tank.entity").StorageTank[];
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
        data: import("./storage-tank.entity").StorageTank;
    }>;
    update(id: string, body: UpdateStorageTankDto, requesterId: string): Promise<{
        message: string;
        data: import("./storage-tank.entity").StorageTank;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
