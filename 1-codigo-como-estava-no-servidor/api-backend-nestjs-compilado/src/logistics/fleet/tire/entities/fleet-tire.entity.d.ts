import { Company } from '../../../../administration/company/company.entity';
import { FleetTruck } from '../../trucks/entities/fleet_truck.entity';
export declare enum FleetTireSide {
    LEFT = "left",
    RIGHT = "right"
}
export declare enum FleetTireAssemblyType {
    SINGLE = "single",
    DUAL = "dual"
}
export declare enum FleetTireDualPosition {
    INNER = "inner",
    OUTER = "outer"
}
export declare enum FleetTireStatus {
    INSTALLED = "installed",
    STOCK = "stock",
    MAINTENANCE = "maintenance",
    INACTIVE = "inactive",
    DAMAGED = "damaged",
    DISCARDED = "discarded"
}
export declare class FleetTire {
    id: string;
    companyId: string;
    truckId: string | null;
    axleNumber: number | null;
    side: FleetTireSide | null;
    assemblyType: FleetTireAssemblyType | null;
    dualPosition: FleetTireDualPosition | null;
    brand: string | null;
    model: string | null;
    size: string | null;
    serialNumber: string | null;
    code: string | null;
    status: FleetTireStatus | null;
    statusReason: string | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    truck?: FleetTruck | null;
}
