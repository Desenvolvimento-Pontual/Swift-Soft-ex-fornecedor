"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClassifierService = void 0;
const common_1 = require("@nestjs/common");
const churn_status_enum_1 = require("../../domain/enums/churn-status.enum");
const aggregation_strategy_enum_1 = require("../../domain/enums/aggregation-strategy.enum");
const indicator_state_enum_1 = require("../../domain/enums/indicator-state.enum");
let ClassifierService = class ClassifierService {
    classify(volume, interval, frequency, mix, config) {
        const results = { volume, interval, frequency, mix };
        const neutralCount = Object.values(results).filter((r) => r.state === indicator_state_enum_1.IndicatorState.NEUTRO).length;
        if (neutralCount >= 2) {
            return { status: churn_status_enum_1.ChurnStatus.SEM_DADOS_SUFICIENTES, reasons: results };
        }
        if (config.strategy === aggregation_strategy_enum_1.AggregationStrategy.CONTAGEM) {
            return this.classifyByCount(results);
        }
        else {
            return this.classifyByScore(results, config);
        }
    }
    classifyByCount(results) {
        const criticalCount = Object.values(results).filter((r) => r.state === indicator_state_enum_1.IndicatorState.CRITICO).length;
        const attentionCount = Object.values(results).filter((r) => r.state === indicator_state_enum_1.IndicatorState.ATENCAO).length;
        if (criticalCount >= 1) {
            return { status: churn_status_enum_1.ChurnStatus.RISCO, reasons: results };
        }
        else if (attentionCount >= 2) {
            return { status: churn_status_enum_1.ChurnStatus.RISCO, reasons: results };
        }
        else if (attentionCount === 1) {
            return { status: churn_status_enum_1.ChurnStatus.ATENCAO, reasons: results };
        }
        else {
            return { status: churn_status_enum_1.ChurnStatus.ESTABILIDADE, reasons: results };
        }
    }
    classifyByScore(results, config) {
        const scores = {
            volume: this.getScore(results.volume.state),
            interval: this.getScore(results.interval.state),
            frequency: this.getScore(results.frequency.state),
            mix: this.getScore(results.mix.state),
        };
        const totalScore = scores.volume * config.weights.volume +
            scores.interval * config.weights.interval +
            scores.frequency * config.weights.frequency +
            scores.mix * config.weights.mix;
        let status;
        if (totalScore < config.scoreThresholds.attention) {
            status = churn_status_enum_1.ChurnStatus.ESTABILIDADE;
        }
        else if (totalScore < config.scoreThresholds.risk) {
            status = churn_status_enum_1.ChurnStatus.ATENCAO;
        }
        else {
            status = churn_status_enum_1.ChurnStatus.RISCO;
        }
        return { status, score: totalScore, reasons: results };
    }
    getScore(state) {
        switch (state) {
            case indicator_state_enum_1.IndicatorState.OK:
                return 0;
            case indicator_state_enum_1.IndicatorState.ATENCAO:
                return 1;
            case indicator_state_enum_1.IndicatorState.CRITICO:
                return 3;
            default:
                return 0;
        }
    }
};
exports.ClassifierService = ClassifierService;
exports.ClassifierService = ClassifierService = __decorate([
    (0, common_1.Injectable)()
], ClassifierService);
//# sourceMappingURL=classifier.service.js.map