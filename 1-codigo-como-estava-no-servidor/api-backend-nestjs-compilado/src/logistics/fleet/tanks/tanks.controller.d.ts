import { TanksService } from './tanks.service';
import { TankPaginationDto, CreateTankDto, UpdateTankDto } from './tanks.schema';
export declare class TanksController {
    private readonly tanksService;
    constructor(tanksService: TanksService);
    create(body: CreateTankDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-tank.entity").FleetTank;
    }>;
    findAll(query: TankPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-tank.entity").FleetTank[];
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
        data: import("./entities/fleet-tank.entity").FleetTank;
    }>;
    update(id: string, body: UpdateTankDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-tank.entity").FleetTank;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
