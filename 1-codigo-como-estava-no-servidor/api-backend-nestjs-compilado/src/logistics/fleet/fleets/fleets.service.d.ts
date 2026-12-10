import { Repository } from 'typeorm';
import { Fleet } from './entities/fleet.entity';
import { CreateFleetInput, FleetPaginationInput, UpdateFleetInput } from './fleets.schema';
import { User } from '../../../administration/users/user.entity';
import { FleetCarrier } from '../carriers/entities/fleet-carrier.entity';
export declare class FleetsService {
    private readonly fleetRepo;
    private readonly carrierRepo;
    private readonly userRepo;
    constructor(fleetRepo: Repository<Fleet>, carrierRepo: Repository<FleetCarrier>, userRepo: Repository<User>);
    private requesterCompanyId;
    private validateTypeCarrier;
    private contractIsActive;
    private validateThirdPartyCarrier;
    create(data: CreateFleetInput, requesterId: string): Promise<{
        message: string;
        data: Fleet;
    }>;
    list(query: FleetPaginationInput, requesterId: string): Promise<{
        message: string;
        data: Fleet[];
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
        data: Fleet;
    }>;
    update(id: string, data: UpdateFleetInput, requesterId: string): Promise<{
        message: string;
        data: Fleet;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
