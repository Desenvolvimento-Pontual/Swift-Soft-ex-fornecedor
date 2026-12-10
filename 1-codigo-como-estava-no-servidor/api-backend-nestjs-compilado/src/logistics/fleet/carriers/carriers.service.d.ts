import { Repository } from 'typeorm';
import { FleetCarrier } from './entities/fleet-carrier.entity';
import { CarrierPaginationInput, CreateCarrierInput, UpdateCarrierInput } from './carriers.schema';
import { User } from '../../../administration/users/user.entity';
export declare class CarriersService {
    private readonly carrierRepo;
    private readonly userRepo;
    constructor(carrierRepo: Repository<FleetCarrier>, userRepo: Repository<User>);
    private sanitizeDigits;
    private assertCnpj;
    private assertRntrc;
    private ensureContractRange;
    private requesterCompanyId;
    create(data: CreateCarrierInput, requesterId: string): Promise<{
        message: string;
        data: FleetCarrier;
    }>;
    list(query: CarrierPaginationInput, requesterId: string): Promise<{
        message: string;
        data: FleetCarrier[];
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
        data: FleetCarrier;
    }>;
    update(id: string, data: UpdateCarrierInput, requesterId: string): Promise<{
        message: string;
        data: FleetCarrier;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
