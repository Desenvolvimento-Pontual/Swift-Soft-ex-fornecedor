"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChurnModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const schedule_1 = require("@nestjs/schedule");
const customers_module_1 = require("../administration/customers/customers.module");
const entities_1 = require("../administration/customers/entities");
const user_entity_1 = require("../administration/users/user.entity");
const negotiation_entity_1 = require("../administration/negotiations/negotiation.entity");
const churn_configuration_entity_1 = require("./entities/churn-configuration.entity");
const churn_execution_entity_1 = require("./entities/churn-execution.entity");
const indicator_snapshot_entity_1 = require("./entities/indicator-snapshot.entity");
const classification_snapshot_entity_1 = require("./entities/classification-snapshot.entity");
const current_classification_entity_1 = require("./entities/current-classification.entity");
const volume_indicator_service_1 = require("./application/services/volume-indicator.service");
const interval_indicator_service_1 = require("./application/services/interval-indicator.service");
const frequency_indicator_service_1 = require("./application/services/frequency-indicator.service");
const mix_indicator_service_1 = require("./application/services/mix-indicator.service");
const classifier_service_1 = require("./application/services/classifier.service");
const orchestrator_service_1 = require("./application/services/orchestrator.service");
const customer_history_repository_1 = require("./infrastructure/repositories/customer-history.repository");
const configuration_repository_1 = require("./infrastructure/repositories/configuration.repository");
const churn_controller_1 = require("./interface/controllers/churn.controller");
const churn_job_1 = require("./interface/jobs/churn-job");
let ChurnModule = class ChurnModule {
    constructor(configRepo) {
        this.configRepo = configRepo;
    }
    async onModuleInit() {
        await this.configRepo.bootstrapInitialConfig();
    }
};
exports.ChurnModule = ChurnModule;
exports.ChurnModule = ChurnModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                churn_configuration_entity_1.ChurnConfiguration,
                churn_execution_entity_1.ChurnExecution,
                indicator_snapshot_entity_1.IndicatorSnapshot,
                classification_snapshot_entity_1.ClassificationSnapshot,
                current_classification_entity_1.CurrentClassification,
                entities_1.Customer,
                user_entity_1.User,
                negotiation_entity_1.Negotiation,
            ]),
            schedule_1.ScheduleModule.forRoot(),
            customers_module_1.CustomersModule,
        ],
        providers: [
            volume_indicator_service_1.VolumeIndicatorService,
            interval_indicator_service_1.IntervalIndicatorService,
            frequency_indicator_service_1.FrequencyIndicatorService,
            mix_indicator_service_1.MixIndicatorService,
            classifier_service_1.ClassifierService,
            orchestrator_service_1.OrchestratorService,
            customer_history_repository_1.CustomerHistoryRepository,
            configuration_repository_1.ConfigurationRepository,
            churn_job_1.ChurnJob,
        ],
        controllers: [churn_controller_1.ChurnController],
        exports: [orchestrator_service_1.OrchestratorService, configuration_repository_1.ConfigurationRepository],
    }),
    __metadata("design:paramtypes", [configuration_repository_1.ConfigurationRepository])
], ChurnModule);
//# sourceMappingURL=churn.module.js.map