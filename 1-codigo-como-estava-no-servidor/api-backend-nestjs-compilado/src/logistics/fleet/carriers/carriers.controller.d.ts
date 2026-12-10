import { CarrierPaginationDto, CreateCarrierDto, UpdateCarrierDto } from './carriers.schema';
import { CarriersService } from './carriers.service';
export declare class CarriersController {
    private readonly carriersService;
    constructor(carriersService: CarriersService);
    create(body: CreateCarrierDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-carrier.entity").FleetCarrier;
    }>;
    findAll(query: CarrierPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-carrier.entity").FleetCarrier[];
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
        data: import("./entities/fleet-carrier.entity").FleetCarrier;
    }>;
    update(id: string, body: UpdateCarrierDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-carrier.entity").FleetCarrier;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
