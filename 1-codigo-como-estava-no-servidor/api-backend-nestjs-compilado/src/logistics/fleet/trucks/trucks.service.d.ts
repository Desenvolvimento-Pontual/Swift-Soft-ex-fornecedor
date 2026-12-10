import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { FleetTruck } from './entities/fleet_truck.entity';
import { CreateTruckInput, TruckPaginationInput, UpdateTruckInput } from './trucks.schema';
import { User } from '../../../administration/users/user.entity';
import { UserRule } from '../../../administration/users/user-rule.entity';
import { Fleet } from '../fleets/entities/fleet.entity';
export declare class TrucksService {
    private readonly truckRepo;
    private readonly userRepo;
    private readonly userRuleRepo;
    private readonly fleetRepo;
    private readonly i18n;
    private readonly DRIVER_RULE_NAME;
    constructor(truckRepo: Repository<FleetTruck>, userRepo: Repository<User>, userRuleRepo: Repository<UserRule>, fleetRepo: Repository<Fleet>, i18n: I18nService);
    private getLang;
    private requesterCompanyId;
    private validateDriverUser;
    private validateFleet;
    create(data: CreateTruckInput, requesterId: string): Promise<{
        message: string;
        data: FleetTruck;
    }>;
    list(query: TruckPaginationInput, requesterId: string): Promise<{
        message: string;
        data: FleetTruck[];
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
        data: FleetTruck;
    }>;
    update(id: string, data: UpdateTruckInput, requesterId: string): Promise<{
        message: string;
        data: FleetTruck;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    listAvailableDrivers(requesterId: string): Promise<{
        message: string;
        data: User[];
    }>;
}
