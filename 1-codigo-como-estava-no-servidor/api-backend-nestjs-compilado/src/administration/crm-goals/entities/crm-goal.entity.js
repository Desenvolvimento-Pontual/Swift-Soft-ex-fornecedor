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
exports.CrmGoal = exports.CrmGoalDirection = exports.CrmGoalScopeType = exports.CrmGoalMetricKey = void 0;
const typeorm_1 = require("typeorm");
var CrmGoalMetricKey;
(function (CrmGoalMetricKey) {
    CrmGoalMetricKey["VOLUME"] = "volume_vendido";
    CrmGoalMetricKey["NET_REVENUE"] = "faturamento_liquido";
    CrmGoalMetricKey["CONTRIBUTION_MARGIN"] = "margem_contribuicao";
    CrmGoalMetricKey["NEW_CUSTOMERS"] = "novos_clientes";
    CrmGoalMetricKey["REGIONAL_GROWTH"] = "crescimento_regional";
    CrmGoalMetricKey["PRODUCT_MARGIN"] = "margem_produto";
    CrmGoalMetricKey["INADIMPLENCIA_MAXIMA"] = "inadimplencia_maxima";
    CrmGoalMetricKey["NPS"] = "nps";
})(CrmGoalMetricKey || (exports.CrmGoalMetricKey = CrmGoalMetricKey = {}));
var CrmGoalScopeType;
(function (CrmGoalScopeType) {
    CrmGoalScopeType["GLOBAL"] = "GLOBAL";
    CrmGoalScopeType["PRODUCT"] = "PRODUCT";
    CrmGoalScopeType["REGION"] = "REGION";
    CrmGoalScopeType["SEGMENT"] = "SEGMENT";
})(CrmGoalScopeType || (exports.CrmGoalScopeType = CrmGoalScopeType = {}));
var CrmGoalDirection;
(function (CrmGoalDirection) {
    CrmGoalDirection["HIGHER_IS_BETTER"] = "HIGHER_IS_BETTER";
    CrmGoalDirection["LOWER_IS_BETTER"] = "LOWER_IS_BETTER";
})(CrmGoalDirection || (exports.CrmGoalDirection = CrmGoalDirection = {}));
let CrmGoal = class CrmGoal {
};
exports.CrmGoal = CrmGoal;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], CrmGoal.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text' }),
    __metadata("design:type", String)
], CrmGoal.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'metric_key',
        type: 'enum',
        enum: CrmGoalMetricKey,
    }),
    __metadata("design:type", String)
], CrmGoal.prototype, "metricKey", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'scope_type',
        type: 'enum',
        enum: CrmGoalScopeType,
        default: CrmGoalScopeType.GLOBAL,
    }),
    __metadata("design:type", String)
], CrmGoal.prototype, "scopeType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'scope_ref', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CrmGoal.prototype, "scopeRef", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'period_start', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CrmGoal.prototype, "periodStart", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'period_end', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CrmGoal.prototype, "periodEnd", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'target_value', type: 'numeric' }),
    __metadata("design:type", String)
], CrmGoal.prototype, "targetValue", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'direction',
        type: 'enum',
        enum: CrmGoalDirection,
        default: CrmGoalDirection.HIGHER_IS_BETTER,
    }),
    __metadata("design:type", String)
], CrmGoal.prototype, "direction", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], CrmGoal.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CrmGoal.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CrmGoal.prototype, "updatedAt", void 0);
exports.CrmGoal = CrmGoal = __decorate([
    (0, typeorm_1.Entity)({ name: 'crm_goal' })
], CrmGoal);
//# sourceMappingURL=crm-goal.entity.js.map