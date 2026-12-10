import { CreateFleetDto, FleetPaginationDto, UpdateFleetDto } from './fleets.schema';
import { FleetsService } from './fleets.service';
export declare class FleetsController {
    private readonly fleetsService;
    constructor(fleetsService: FleetsService);
    create(body: CreateFleetDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet.entity").Fleet;
    }>;
    findAll(query: FleetPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet.entity").Fleet[];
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
        data: import("./entities/fleet.entity").Fleet;
    }>;
    update(id: string, body: UpdateFleetDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet.entity").Fleet;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
