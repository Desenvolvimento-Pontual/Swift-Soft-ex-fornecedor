"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrchestratorService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto = __importStar(require("crypto"));
const churn_execution_entity_1 = require("../../entities/churn-execution.entity");
const indicator_snapshot_entity_1 = require("../../entities/indicator-snapshot.entity");
const classification_snapshot_entity_1 = require("../../entities/classification-snapshot.entity");
const current_classification_entity_1 = require("../../entities/current-classification.entity");
const customer_history_repository_1 = require("../../infrastructure/repositories/customer-history.repository");
const configuration_repository_1 = require("../../infrastructure/repositories/configuration.repository");
const volume_indicator_service_1 = require("./volume-indicator.service");
const interval_indicator_service_1 = require("./interval-indicator.service");
const frequency_indicator_service_1 = require("./frequency-indicator.service");
const mix_indicator_service_1 = require("./mix-indicator.service");
const classifier_service_1 = require("./classifier.service");
let OrchestratorService = class OrchestratorService {
    constructor(executionRepo, indicatorSnapshotRepo, classificationSnapshotRepo, currentClassificationRepo, dataSource, customerHistoryRepo, configRepo, volumeService, intervalService, frequencyService, mixService, classifierService) {
        this.executionRepo = executionRepo;
        this.indicatorSnapshotRepo = indicatorSnapshotRepo;
        this.classificationSnapshotRepo = classificationSnapshotRepo;
        this.currentClassificationRepo = currentClassificationRepo;
        this.dataSource = dataSource;
        this.customerHistoryRepo = customerHistoryRepo;
        this.configRepo = configRepo;
        this.volumeService = volumeService;
        this.intervalService = intervalService;
        this.frequencyService = frequencyService;
        this.mixService = mixService;
        this.classifierService = classifierService;
    }
    async runBatch() {
        const configEntity = await this.configRepo.getActiveConfiguration();
        if (!configEntity)
            throw new Error('No active configuration');
        const execution = new churn_execution_entity_1.ChurnExecution();
        execution.configurationId = configEntity.id;
        execution.startedAt = new Date();
        execution.status = 'running';
        execution.processedCustomers = 0;
        execution.parametersHash = this.generateHash(configEntity);
        await this.executionRepo.save(execution);
        let processed = 0;
        const cursor = this.customerHistoryRepo.getCustomerHistoryCursor(configEntity.windowDays * 2);
        for await (const history of cursor) {
            await this.processCustomer(history, configEntity, execution.id);
            processed++;
        }
        execution.finishedAt = new Date();
        execution.status = 'completed';
        execution.processedCustomers = processed;
        await this.executionRepo.save(execution);
        return { executionId: execution.id, processed };
    }
    async runSingle(customerId) {
        const configEntity = await this.configRepo.getActiveConfiguration();
        if (!configEntity)
            throw new Error('No active configuration');
        const history = await this.customerHistoryRepo.getCustomerHistory(customerId);
        if (!history)
            throw new Error('Customer not found');
        return this.classifyCustomer(history, configEntity);
    }
    async processCustomer(history, configEntity, executionId) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const result = this.classifyCustomer(history, configEntity);
            const indicators = ['volume', 'interval', 'frequency', 'mix'];
            for (const indicator of indicators) {
                const snapshot = new indicator_snapshot_entity_1.IndicatorSnapshot();
                snapshot.executionId = executionId;
                snapshot.customerId = history.customerId;
                snapshot.indicator = indicator;
                snapshot.metric = result.reasons[indicator].metric;
                snapshot.state = result.reasons[indicator].state;
                snapshot.rawData = result.reasons[indicator].rawData;
                await queryRunner.manager.save(snapshot);
            }
            const classSnapshot = new classification_snapshot_entity_1.ClassificationSnapshot();
            classSnapshot.executionId = executionId;
            classSnapshot.customerId = history.customerId;
            classSnapshot.status = result.status;
            classSnapshot.score = result.score || null;
            classSnapshot.reasons = result.reasons;
            await queryRunner.manager.save(classSnapshot);
            await queryRunner.manager.upsert(current_classification_entity_1.CurrentClassification, {
                customerId: history.customerId,
                status: result.status,
                score: result.score || null,
                reasons: result.reasons,
                calculatedAt: new Date(),
                ruleVersion: configEntity.version,
            }, ['customerId']);
            await queryRunner.commitTransaction();
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    classifyCustomer(history, configEntity) {
        const config = {
            version: configEntity.version,
            effectiveFrom: configEntity.effectiveFrom,
            effectiveTo: configEntity.effectiveTo,
            windowDays: configEntity.windowDays,
            strategy: configEntity.strategy,
            thresholds: configEntity.thresholds,
            weights: configEntity.weights,
            scoreThresholds: configEntity.scoreThresholds,
            author: configEntity.author,
            notes: configEntity.notes,
        };
        const volume = this.volumeService.calculate(history, config.windowDays, config.thresholds.volume);
        const interval = this.intervalService.calculate(history, config.windowDays, config.thresholds.interval);
        const frequency = this.frequencyService.calculate(history, config.windowDays, config.thresholds.frequency);
        const mix = this.mixService.calculate(history, config.windowDays, config.thresholds.mix);
        return this.classifierService.classify(volume, interval, frequency, mix, config);
    }
    generateHash(config) {
        const canonical = this.canonicalizeObject(config);
        const data = JSON.stringify(canonical);
        return crypto.createHash('sha256').update(data).digest('hex');
    }
    canonicalizeObject(obj) {
        if (obj === null || obj === undefined)
            return obj;
        if (typeof obj !== 'object')
            return obj;
        if (Array.isArray(obj))
            return obj.map((item) => this.canonicalizeObject(item));
        const sorted = {};
        Object.keys(obj)
            .sort()
            .forEach((key) => {
            sorted[key] = this.canonicalizeObject(obj[key]);
        });
        return sorted;
    }
};
exports.OrchestratorService = OrchestratorService;
exports.OrchestratorService = OrchestratorService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(churn_execution_entity_1.ChurnExecution)),
    __param(1, (0, typeorm_1.InjectRepository)(indicator_snapshot_entity_1.IndicatorSnapshot)),
    __param(2, (0, typeorm_1.InjectRepository)(classification_snapshot_entity_1.ClassificationSnapshot)),
    __param(3, (0, typeorm_1.InjectRepository)(current_classification_entity_1.CurrentClassification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        customer_history_repository_1.CustomerHistoryRepository,
        configuration_repository_1.ConfigurationRepository,
        volume_indicator_service_1.VolumeIndicatorService,
        interval_indicator_service_1.IntervalIndicatorService,
        frequency_indicator_service_1.FrequencyIndicatorService,
        mix_indicator_service_1.MixIndicatorService,
        classifier_service_1.ClassifierService])
], OrchestratorService);
//# sourceMappingURL=orchestrator.service.js.map