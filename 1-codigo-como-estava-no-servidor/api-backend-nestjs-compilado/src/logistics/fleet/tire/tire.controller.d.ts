import { TireService } from './tire.service';
import { CreateFleetTireDto, FleetTirePaginationDto, UpdateFleetTireDto } from './tire.schema';
export declare class TireController {
    private readonly tireService;
    constructor(tireService: TireService);
    create(body: CreateFleetTireDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-tire.entity").FleetTire;
    }>;
    findAll(query: FleetTirePaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-tire.entity").FleetTire[];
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
        data: import("./entities/fleet-tire.entity").FleetTire;
    }>;
    update(id: string, body: UpdateFleetTireDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-tire.entity").FleetTire;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
