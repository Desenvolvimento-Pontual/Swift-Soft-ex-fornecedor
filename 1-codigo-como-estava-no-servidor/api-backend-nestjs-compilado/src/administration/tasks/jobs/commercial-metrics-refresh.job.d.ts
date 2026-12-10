import { Repository } from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';
import { Negotiation } from '../../negotiations/negotiation.entity';
export declare class CommercialMetricsRefreshJob {
    private readonly negotiationRepo;
    private readonly customerRepo;
    private readonly logger;
    constructor(negotiationRepo: Repository<Negotiation>, customerRepo: Repository<Customer>);
    run(): Promise<{
        updatedCustomers: number;
        eligibleNegotiations: number;
    }>;
    refresh(): Promise<{
        updatedCustomers: number;
        eligibleNegotiations: number;
    }>;
    private averageVolumeBetween;
    private isWonNegotiation;
    private resolveVolume;
    private daysAgo;
    private toNumber;
}
