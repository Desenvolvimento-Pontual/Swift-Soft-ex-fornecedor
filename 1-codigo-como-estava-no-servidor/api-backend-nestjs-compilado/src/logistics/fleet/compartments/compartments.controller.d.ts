import { CompartmentsService } from './compartments.service';
import { CompartmentPaginationDto, CreateCompartmentDto, UpdateCompartmentDto } from './compartments.schema';
export declare class CompartmentsController {
    private readonly compartmentsService;
    constructor(compartmentsService: CompartmentsService);
    create(body: CreateCompartmentDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet_compartment.entity").FleetCompartment;
    }>;
    findAll(query: CompartmentPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet_compartment.entity").FleetCompartment[];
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
        data: import("./entities/fleet_compartment.entity").FleetCompartment;
    }>;
    update(id: string, body: UpdateCompartmentDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet_compartment.entity").FleetCompartment;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
