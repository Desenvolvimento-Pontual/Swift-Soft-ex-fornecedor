import { TrucksService } from 'src/logistics/fleet/trucks/trucks.service';
import { CreateTruckDto, TruckPaginationDto, UpdateTruckDto } from './trucks.schema';
export declare class TrucksController {
    private readonly trucksService;
    constructor(trucksService: TrucksService);
    create(body: CreateTruckDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet_truck.entity").FleetTruck;
    }>;
    findAll(query: TruckPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet_truck.entity").FleetTruck[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    listAvailableDrivers(requesterId: string): Promise<{
        message: string;
        data: import("../../../administration/users/user.entity").User[];
    }>;
    findOne(id: string, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet_truck.entity").FleetTruck;
    }>;
    update(id: string, body: UpdateTruckDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet_truck.entity").FleetTruck;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
