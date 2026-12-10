import { Repository } from 'typeorm';
import { OrchestratorService } from '../../application/services/orchestrator.service';
import { ConfigurationRepository } from '../../infrastructure/repositories/configuration.repository';
import { CurrentClassification } from '../../entities/current-classification.entity';
import { ChurnStatus } from '../../domain/enums/churn-status.enum';
import { Customer } from '../../../administration/customers/entities';
import { Negotiation } from '../../../administration/negotiations/negotiation.entity';
import { User } from '../../../administration/users/user.entity';
export declare class ChurnController {
    private orchestrator;
    private configRepo;
    private currentClassificationRepo;
    private customerRepo;
    private negotiationRepo;
    private userRepo;
    constructor(orchestrator: OrchestratorService, configRepo: ConfigurationRepository, currentClassificationRepo: Repository<CurrentClassification>, customerRepo: Repository<Customer>, negotiationRepo: Repository<Negotiation>, userRepo: Repository<User>);
    runBatch(): Promise<{
        executionId: string;
        processed: number;
    }>;
    dashboard(status?: string, page?: number, limit?: number): Promise<{
        summary: {
            total: number;
            risco: number;
            atencao: number;
            estabilidade: number;
            semDadosSuficientes: number;
        };
        indicatorHeaders: {
            volume: string;
            frequency: string;
            interval: string;
            mix: string;
        };
        data: {
            customerId: string;
            customerName: string;
            status: string;
            statusLabel: string;
            score: number;
            indicators: any;
            calculatedAt: Date;
            ruleVersion: number;
            updatedAt: Date;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getCustomerClassification(customerId: string): Promise<{
        customerId: string;
        status: ChurnStatus;
        statusLabel: string;
        score: number;
        indicatorHeaders: {
            volume: string;
            frequency: string;
            interval: string;
            mix: string;
        };
        indicators: any;
        calculatedAt: Date;
        ruleVersion: number;
    }>;
    seedDevData(reset?: string): Promise<{
        message: string;
        seedKey: string;
        resetApplied: boolean;
        customers: {
            id: string;
            name: string;
            expected: string;
        }[];
        nextRequests: string[];
    }>;
    private normalizeStatus;
    private formatIndicators;
    private getIndicatorHeaders;
    private parseIndicators;
    private getIndicatorStateLabel;
    private getStatusLabel;
    private daysAgo;
    private getSeedCustomerNames;
    private buildSummary;
}
