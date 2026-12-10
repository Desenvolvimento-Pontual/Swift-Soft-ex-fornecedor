import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';
import { User } from '../../../administration/users/user.entity';
import { Rule } from '../../../administration/rules/rule.entity';
import { UserRule } from '../../../administration/users/user-rule.entity';
import { RoleRule } from '../../../administration/roles/role-rule.entity';
import { FleetCarrier } from '../carriers/entities/fleet-carrier.entity';
import { Fleet } from '../fleets/entities/fleet.entity';
import { FleetTruck } from '../trucks/entities/fleet_truck.entity';
import { FleetTruckDocuments } from '../trucks/truck-documents/entities/fleet-truck-documents.entity';
import { FleetDriverDocument } from '../trucks/driver-documents/entities/fleet-driver-document.entity';
import { FleetTank } from '../tanks/entities/fleet-tank.entity';
import { FleetCompartment } from '../compartments/entities/fleet_compartment.entity';
import { FleetTire } from '../tire/entities/fleet-tire.entity';
import { FleetOverviewQueryInput } from './overview.schema';
type FleetListItem = {
    id: string;
    type: 'carrier' | 'fleet' | 'truck' | 'truck_document' | 'driver_document' | 'tank' | 'compartment' | 'tire' | 'driver';
    title: string;
    subtitle: string | null;
    status: string | null;
    reference: string | null;
    expirationDate: string | null;
    createdAt: Date | null;
    data: any;
};
export declare class FleetOverviewService {
    private readonly userRepo;
    private readonly ruleRepo;
    private readonly userRuleRepo;
    private readonly roleRuleRepo;
    private readonly carrierRepo;
    private readonly fleetRepo;
    private readonly truckRepo;
    private readonly truckDocRepo;
    private readonly driverDocRepo;
    private readonly tankRepo;
    private readonly compartmentRepo;
    private readonly tireRepo;
    private readonly i18n;
    private readonly DRIVER_RULE_NAME;
    constructor(userRepo: Repository<User>, ruleRepo: Repository<Rule>, userRuleRepo: Repository<UserRule>, roleRuleRepo: Repository<RoleRule>, carrierRepo: Repository<FleetCarrier>, fleetRepo: Repository<Fleet>, truckRepo: Repository<FleetTruck>, truckDocRepo: Repository<FleetTruckDocuments>, driverDocRepo: Repository<FleetDriverDocument>, tankRepo: Repository<FleetTank>, compartmentRepo: Repository<FleetCompartment>, tireRepo: Repository<FleetTire>, i18n: I18nService);
    private getLang;
    private requesterCompanyId;
    listAll(query: FleetOverviewQueryInput, requesterId: string): Promise<{
        message: string;
        data: FleetListItem[];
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
export {};
