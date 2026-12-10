import { Repository } from 'typeorm';
import { ChurnConfiguration } from '../../entities/churn-configuration.entity';
import { ChurnConfig } from '../../domain/interfaces/churn-configuration.interface';
export declare class ConfigurationRepository {
    private configRepo;
    constructor(configRepo: Repository<ChurnConfiguration>);
    getActiveConfiguration(): Promise<ChurnConfiguration | null>;
    createNewVersion(newConfig: Omit<ChurnConfig, 'version' | 'effectiveFrom' | 'effectiveTo'>): Promise<ChurnConfiguration>;
    bootstrapInitialConfig(): Promise<void>;
}
