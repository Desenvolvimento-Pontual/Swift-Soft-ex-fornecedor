import { FleetOverviewQueryDto } from './overview.schema';
import { FleetOverviewService } from './overview.service';
export declare class FleetOverviewController {
    private readonly service;
    constructor(service: FleetOverviewService);
    listAll(query: FleetOverviewQueryDto, requesterId: string): Promise<{
        message: string;
        data: {
            id: string;
            type: "carrier" | "fleet" | "truck" | "truck_document" | "driver_document" | "tank" | "compartment" | "tire" | "driver";
            title: string;
            subtitle: string | null;
            status: string | null;
            reference: string | null;
            expirationDate: string | null;
            createdAt: Date | null;
            data: any;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
}
