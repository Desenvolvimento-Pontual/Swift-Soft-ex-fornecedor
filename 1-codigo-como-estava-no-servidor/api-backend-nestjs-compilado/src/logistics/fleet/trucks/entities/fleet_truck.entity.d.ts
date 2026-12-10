import { Company } from '../../../../administration/company/company.entity';
import { User } from '../../../../administration/users/user.entity';
import { FleetTruckDocuments } from '../truck-documents/entities/fleet-truck-documents.entity';
import { FleetTank } from '../../tanks/entities/fleet-tank.entity';
import { FleetTire } from '../../tire/entities/fleet-tire.entity';
import { Fleet } from '../../fleets/entities/fleet.entity';
export declare class FleetTruck {
    static readonly statuses: readonly ["active", "inactive", "maintenance", "blocked"];
    id: string;
    companyId: string;
    fleetId: string | null;
    driverUserId: string | null;
    name: string | null;
    plate: string | null;
    description: string | null;
    status: FleetTruckStatus | null;
    statusReason: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company | null;
    fleet?: Fleet | null;
    driver?: User | null;
    tanks?: FleetTank[];
    tires?: FleetTire[];
    documents?: FleetTruckDocuments[];
}
export declare enum FleetTruckStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    MAINTENANCE = "maintenance",
    BLOCKED = "blocked"
}
