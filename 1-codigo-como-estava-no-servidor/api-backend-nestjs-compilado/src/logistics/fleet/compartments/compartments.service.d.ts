import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { FleetCompartment } from './entities/fleet_compartment.entity';
import { FleetTank } from '../tanks/entities/fleet-tank.entity';
import { CompartmentPaginationInput, CreateCompartmentInput, UpdateCompartmentInput } from './compartments.schema';
import { User } from '../../../administration/users/user.entity';
export declare class CompartmentsService {
    private readonly compartmentRepo;
    private readonly tankRepo;
    private readonly userRepo;
    private readonly i18n;
    constructor(compartmentRepo: Repository<FleetCompartment>, tankRepo: Repository<FleetTank>, userRepo: Repository<User>, i18n: I18nService);
    private getLang;
    private requesterCompanyId;
    private assertTankInCompany;
    create(data: CreateCompartmentInput, requesterId: string): Promise<{
        message: string;
        data: FleetCompartment;
    }>;
    list(query: CompartmentPaginationInput, requesterId: string): Promise<{
        message: string;
        data: FleetCompartment[];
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
        data: FleetCompartment;
    }>;
    update(id: string, data: UpdateCompartmentInput, requesterId: string): Promise<{
        message: string;
        data: FleetCompartment;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
