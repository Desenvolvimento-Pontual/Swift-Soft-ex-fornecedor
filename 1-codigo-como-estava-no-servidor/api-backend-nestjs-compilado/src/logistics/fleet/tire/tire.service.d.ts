import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { FleetTire } from './entities/fleet-tire.entity';
import { FleetTruck } from '../trucks/entities/fleet_truck.entity';
import { CreateFleetTireInput, FleetTirePaginationInput, UpdateFleetTireInput } from './tire.schema';
import { User } from '../../../administration/users/user.entity';
export declare class TireService {
    private readonly tireRepo;
    private readonly truckRepo;
    private readonly userRepo;
    private readonly i18n;
    constructor(tireRepo: Repository<FleetTire>, truckRepo: Repository<FleetTruck>, userRepo: Repository<User>, i18n: I18nService);
    private getLang;
    private requesterCompanyId;
    private assertTruckInCompany;
    private statusRequiresReason;
    private validateBusinessRules;
    create(data: CreateFleetTireInput, requesterId: string): Promise<{
        message: string;
        data: FleetTire;
    }>;
    list(query: FleetTirePaginationInput, requesterId: string): Promise<{
        message: string;
        data: FleetTire[];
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
        data: FleetTire;
    }>;
    update(id: string, data: UpdateFleetTireInput, requesterId: string): Promise<{
        message: string;
        data: FleetTire;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
