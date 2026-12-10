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
var CommercialMetricsRefreshJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommercialMetricsRefreshJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const negotiation_stock_contract_1 = require("../../../logistics/storage/contracts/negotiation-stock.contract");
const customer_entity_1 = require("../../customers/entities/customer.entity");
const negotiation_entity_1 = require("../../negotiations/negotiation.entity");
const WON_NEGOTIATION_STATUSES = ['concluded', 'CONCLUDED', 'won', 'WON'];
let CommercialMetricsRefreshJob = CommercialMetricsRefreshJob_1 = class CommercialMetricsRefreshJob {
    constructor(negotiationRepo, customerRepo) {
        this.negotiationRepo = negotiationRepo;
        this.customerRepo = customerRepo;
        this.logger = new common_1.Logger(CommercialMetricsRefreshJob_1.name);
    }
    async run() {
        this.logger.log('Iniciando atualizacao de metricas comerciais.');
        const result = await this.refresh();
        this.logger.log(`Metricas comerciais atualizadas: ${result.updatedCustomers} cliente(s), ${result.eligibleNegotiations} negociacao(oes) elegiveis.`);
        return result;
    }
    async refresh() {
        const now = new Date();
        const last90Start = this.daysAgo(90, now);
        const prev90Start = this.daysAgo(180, now);
        const negotiations = await this.negotiationRepo.find({
            where: { status: (0, typeorm_2.In)(WON_NEGOTIATION_STATUSES) },
            relations: ['customer'],
        });
        const metricsByCustomer = new Map();
        let eligibleNegotiations = 0;
        for (const negotiation of negotiations) {
            if (!negotiation.customerId)
                continue;
            if (!this.isWonNegotiation(negotiation))
                continue;
            const volume = this.resolveVolume(negotiation.payload);
            if (volume === null)
                continue;
            eligibleNegotiations += 1;
            const current = metricsByCustomer.get(negotiation.customerId) ?? {
                lastPurchaseDate: null,
                avgVolumeLast90Days: null,
                avgVolumePrev90Days: null,
            };
            if (!current.lastPurchaseDate ||
                negotiation.createdAt > current.lastPurchaseDate) {
                current.lastPurchaseDate = negotiation.createdAt;
            }
            metricsByCustomer.set(negotiation.customerId, current);
        }
        for (const [customerId, metrics] of metricsByCustomer.entries()) {
            const customerNegotiations = negotiations.filter((negotiation) => negotiation.customerId === customerId &&
                this.isWonNegotiation(negotiation));
            metrics.avgVolumeLast90Days = this.averageVolumeBetween(customerNegotiations, last90Start, now);
            metrics.avgVolumePrev90Days = this.averageVolumeBetween(customerNegotiations, prev90Start, last90Start);
        }
        for (const [customerId, metrics] of metricsByCustomer.entries()) {
            await this.customerRepo.update({ id: customerId }, {
                lastPurchaseDate: metrics.lastPurchaseDate,
                avgVolumeLast90Days: metrics.avgVolumeLast90Days,
                avgVolumePrev90Days: metrics.avgVolumePrev90Days,
            });
        }
        return {
            updatedCustomers: metricsByCustomer.size,
            eligibleNegotiations,
        };
    }
    averageVolumeBetween(negotiations, start, end) {
        const volumes = negotiations
            .filter((negotiation) => negotiation.createdAt >= start && negotiation.createdAt < end)
            .map((negotiation) => this.resolveVolume(negotiation.payload))
            .filter((volume) => volume !== null);
        if (!volumes.length)
            return null;
        return Number((volumes.reduce((sum, volume) => sum + volume, 0) / volumes.length).toFixed(2));
    }
    isWonNegotiation(negotiation) {
        const payload = negotiation.payload && typeof negotiation.payload === 'object'
            ? negotiation.payload
            : {};
        return (WON_NEGOTIATION_STATUSES.includes(negotiation.status) ||
            payload.isWon === true);
    }
    resolveVolume(payload) {
        const stock = (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(payload);
        if (stock?.quantityLiters20c && stock.quantityLiters20c > 0) {
            return stock.quantityLiters20c;
        }
        const source = payload && typeof payload === 'object'
            ? payload
            : {};
        for (const key of [
            'volumeSold',
            'quantityLiters20c',
            'quantity',
            'liters',
            'volume',
        ]) {
            const value = this.toNumber(source[key]);
            if (value !== null && value > 0)
                return value;
        }
        return null;
    }
    daysAgo(days, from = new Date()) {
        const date = new Date(from);
        date.setDate(date.getDate() - days);
        return date;
    }
    toNumber(value) {
        if (typeof value === 'number')
            return Number.isFinite(value) ? value : null;
        if (typeof value === 'string' && value.trim()) {
            const raw = value.trim();
            const normalized = raw.includes(',') && raw.includes('.')
                ? raw.replace(/\./g, '').replace(',', '.')
                : raw.includes(',')
                    ? raw.replace(',', '.')
                    : raw;
            const parsed = Number(normalized);
            return Number.isFinite(parsed) ? parsed : null;
        }
        return null;
    }
};
exports.CommercialMetricsRefreshJob = CommercialMetricsRefreshJob;
__decorate([
    (0, schedule_1.Cron)('30 6 * * 1-5'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CommercialMetricsRefreshJob.prototype, "run", null);
exports.CommercialMetricsRefreshJob = CommercialMetricsRefreshJob = CommercialMetricsRefreshJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(negotiation_entity_1.Negotiation)),
    __param(1, (0, typeorm_1.InjectRepository)(customer_entity_1.Customer)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], CommercialMetricsRefreshJob);
//# sourceMappingURL=commercial-metrics-refresh.job.js.map