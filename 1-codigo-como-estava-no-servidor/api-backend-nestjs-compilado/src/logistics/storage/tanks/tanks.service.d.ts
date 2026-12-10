import { I18nService } from 'nestjs-i18n';
import { CreateTankInput, TankPaginationInput, UpdateTankInput } from '../common/schemas';
import { StorageAccessService } from '../common/access.service';
export declare class StorageTanksService {
    private readonly access;
    private readonly i18n;
    constructor(access: StorageAccessService, i18n: I18nService);
    createTank(data: CreateTankInput, requesterId: string): Promise<{
        message: string;
        data: import("./storage-tank.entity").StorageTank;
    }>;
    listTanks(query: TankPaginationInput, requesterId: string): Promise<{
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
    findTank(id: string, requesterId: string): Promise<{
        message: string;
        data: import("./storage-tank.entity").StorageTank;
    }>;
    updateTank(id: string, data: UpdateTankInput, requesterId: string): Promise<{
        message: string;
        data: import("./storage-tank.entity").StorageTank;
    }>;
    removeTank(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
