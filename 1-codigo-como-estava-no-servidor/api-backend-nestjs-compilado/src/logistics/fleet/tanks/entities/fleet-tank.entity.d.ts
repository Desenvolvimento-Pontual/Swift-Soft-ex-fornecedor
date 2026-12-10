import { Company } from '../../../../administration/company/company.entity';
import { FleetTruck } from '../../trucks/entities/fleet_truck.entity';
import { FleetCompartment } from '../../compartments/entities/fleet_compartment.entity';
export declare class FleetTank {
    id: string;
    companyId: string;
    truckId: string | null;
    name: string | null;
    identifier: string | null;
    capacityLiters: string | null;
    description: string | null;
    status: FleetTankStatus | null;
    statusReason: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    truck?: FleetTruck | null;
    compartments?: FleetCompartment[];
}
export declare enum FleetTankStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    MAINTENANCE = "maintenance",
    BLOCKED = "blocked"
}
