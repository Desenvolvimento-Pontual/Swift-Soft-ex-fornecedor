import { Company } from '../../../../administration/company/company.entity';
import { FleetTank } from '../../tanks/entities/fleet-tank.entity';
export declare class FleetCompartment {
    id: string;
    tankId: string;
    companyId: string;
    sequence: number | null;
    name: string | null;
    capacityLiters: string | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    tank?: FleetTank;
    company?: Company;
}
