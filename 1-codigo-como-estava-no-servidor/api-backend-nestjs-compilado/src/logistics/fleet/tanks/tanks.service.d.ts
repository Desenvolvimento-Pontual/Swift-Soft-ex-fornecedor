import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { FleetTank } from './entities/fleet-tank.entity';
import { FleetTruck } from '../trucks/entities/fleet_truck.entity';
import { TankPaginationInput, CreateTankInput, UpdateTankInput } from './tanks.schema';
import { User } from '../../../administration/users/user.entity';
export declare class TanksService {
    private readonly tankRepo;
    private readonly truckRepo;
    private readonly userRepo;
    private readonly i18n;
    constructor(tankRepo: Repository<FleetTank>, truckRepo: Repository<FleetTruck>, userRepo: Repository<User>, i18n: I18nService);
    private getLang;
    private requesterCompanyId;
    private assertTruckInCompany;
    create(data: CreateTankInput, requesterId: string): Promise<{
        message: string;
        data: FleetTank;
    }>;
    list(query: TankPaginationInput, requesterId: string): Promise<{
        message: string;
        data: FleetTank[];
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
        data: FleetTank;
    }>;
    update(id: string, data: UpdateTankInput, requesterId: string): Promise<{
        message: string;
        data: FleetTank;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
