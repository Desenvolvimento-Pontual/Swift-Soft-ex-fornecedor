import { Company } from '../../../../administration/company/company.entity';
import { Fleet } from '../../fleets/entities/fleet.entity';
export declare enum FleetCarrierStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    BLOCKED = "blocked"
}
export declare class FleetCarrier {
    id: string;
    companyId: string;
    razaoSocial: string | null;
    cnpj: string | null;
    rntrc: string | null;
    status: FleetCarrierStatus | null;
    contractStartDate: string | null;
    contractEndDate: string | null;
    contactInfo: Record<string, unknown> | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    fleets?: Fleet[];
}
