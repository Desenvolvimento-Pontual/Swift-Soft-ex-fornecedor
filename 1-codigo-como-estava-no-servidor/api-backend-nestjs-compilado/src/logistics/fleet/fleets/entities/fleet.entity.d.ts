import { Company } from '../../../../administration/company/company.entity';
import { FleetCarrier } from '../../carriers/entities/fleet-carrier.entity';
import { FleetTruck } from '../../trucks/entities/fleet_truck.entity';
export declare enum FleetType {
    OWN = "own",
    THIRD_PARTY = "third_party"
}
export declare enum FleetStatus {
    DRAFT = "draft",
    OPERATIONAL = "operational",
    INACTIVE = "inactive",
    BLOCKED = "blocked"
}
export declare class Fleet {
    id: string;
    companyId: string;
    name: string | null;
    type: FleetType | null;
    carrierId: string | null;
    status: FleetStatus | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    carrier?: FleetCarrier | null;
    trucks?: FleetTruck[];
}
