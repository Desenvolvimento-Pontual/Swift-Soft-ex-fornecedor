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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigurationRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const churn_configuration_entity_1 = require("../../entities/churn-configuration.entity");
const aggregation_strategy_enum_1 = require("../../domain/enums/aggregation-strategy.enum");
let ConfigurationRepository = class ConfigurationRepository {
    constructor(configRepo) {
        this.configRepo = configRepo;
    }
    async getActiveConfiguration() {
        return await this.configRepo.findOne({
            where: { effectiveTo: null },
            order: { version: 'DESC' },
        });
    }
    async createNewVersion(newConfig) {
        const active = await this.configRepo.findOne({
            where: { effectiveTo: null },
        });
        if (active) {
            active.effectiveTo = new Date();
            await this.configRepo.save(active);
        }
        const version = active ? active.version + 1 : 1;
        const entity = new churn_configuration_entity_1.ChurnConfiguration();
        entity.version = version;
        entity.effectiveFrom = new Date();
        entity.effectiveTo = null;
        entity.windowDays = newConfig.windowDays;
        entity.strategy = newConfig.strategy;
        entity.thresholds = newConfig.thresholds;
        entity.weights = newConfig.weights;
        entity.scoreThresholds = newConfig.scoreThresholds;
        entity.author = newConfig.author;
        entity.notes = newConfig.notes;
        await this.configRepo.save(entity);
        return entity;
    }
    async bootstrapInitialConfig() {
        const existing = await this.configRepo.findOne({
            where: { effectiveTo: null },
        });
        if (existing)
            return;
        const initial = {
            windowDays: 90,
            strategy: aggregation_strategy_enum_1.AggregationStrategy.CONTAGEM,
            thresholds: {
                volume: { ok: -0.1, attention: -0.3, critical: -0.5 },
                interval: { ok: 1.2, attention: 1.5, critical: 2.0 },
                frequency: { ok: -0.1, attention: -0.3, critical: -0.5 },
                mix: { ok: -0.1, attention: -0.3, critical: -0.5 },
            },
            weights: { volume: 1, interval: 1, frequency: 1, mix: 1 },
            scoreThresholds: { attention: 2, risk: 5 },
            author: 'system',
            notes: 'Pesos iniciais iguais (1.0) calibrados para estratégia CONTAGEM, que os ignora. ' +
                'Recalibrar pesos antes de migrar para PONTUACAO_PONDERADA: ' +
                'intervalo é sinal mais ruidoso que volume e deve receber peso menor.',
        };
        await this.createNewVersion(initial);
    }
};
exports.ConfigurationRepository = ConfigurationRepository;
exports.ConfigurationRepository = ConfigurationRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(churn_configuration_entity_1.ChurnConfiguration)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ConfigurationRepository);
//# sourceMappingURL=configuration.repository.js.map