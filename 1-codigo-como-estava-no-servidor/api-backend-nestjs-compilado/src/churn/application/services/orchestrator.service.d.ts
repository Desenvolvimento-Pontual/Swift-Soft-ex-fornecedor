import { Repository, DataSource } from 'typeorm';
import { ChurnExecution } from '../../entities/churn-execution.entity';
import { IndicatorSnapshot } from '../../entities/indicator-snapshot.entity';
import { ClassificationSnapshot } from '../../entities/classification-snapshot.entity';
import { CurrentClassification } from '../../entities/current-classification.entity';
import { CustomerHistoryRepository } from '../../infrastructure/repositories/customer-history.repository';
import { ConfigurationRepository } from '../../infrastructure/repositories/configuration.repository';
import { VolumeIndicatorService } from './volume-indicator.service';
import { IntervalIndicatorService } from './interval-indicator.service';
import { FrequencyIndicatorService } from './frequency-indicator.service';
import { MixIndicatorService } from './mix-indicator.service';
import { ClassifierService } from './classifier.service';
import { ClassificationResult } from '../../domain/interfaces/classification-result.interface';
export declare class OrchestratorService {
    private executionRepo;
    private indicatorSnapshotRepo;
    private classificationSnapshotRepo;
    private currentClassificationRepo;
    private dataSource;
    private customerHistoryRepo;
    private configRepo;
    private volumeService;
    private intervalService;
    private frequencyService;
    private mixService;
    private classifierService;
    constructor(executionRepo: Repository<ChurnExecution>, indicatorSnapshotRepo: Repository<IndicatorSnapshot>, classificationSnapshotRepo: Repository<ClassificationSnapshot>, currentClassificationRepo: Repository<CurrentClassification>, dataSource: DataSource, customerHistoryRepo: CustomerHistoryRepository, configRepo: ConfigurationRepository, volumeService: VolumeIndicatorService, intervalService: IntervalIndicatorService, frequencyService: FrequencyIndicatorService, mixService: MixIndicatorService, classifierService: ClassifierService);
    runBatch(): Promise<{
        executionId: string;
        processed: number;
    }>;
    runSingle(customerId: string): Promise<ClassificationResult>;
    private processCustomer;
    private classifyCustomer;
    private generateHash;
    private canonicalizeObject;
}
