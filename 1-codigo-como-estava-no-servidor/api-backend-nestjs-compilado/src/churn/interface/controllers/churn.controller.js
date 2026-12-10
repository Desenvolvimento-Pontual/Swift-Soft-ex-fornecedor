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
exports.ChurnController = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const orchestrator_service_1 = require("../../application/services/orchestrator.service");
const configuration_repository_1 = require("../../infrastructure/repositories/configuration.repository");
const current_classification_entity_1 = require("../../entities/current-classification.entity");
const churn_status_enum_1 = require("../../domain/enums/churn-status.enum");
const entities_1 = require("../../../administration/customers/entities");
const negotiation_entity_1 = require("../../../administration/negotiations/negotiation.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
const CHURN_STATUS_QUERY_MAP = {
    estabilidade: churn_status_enum_1.ChurnStatus.ESTABILIDADE,
    atencao: churn_status_enum_1.ChurnStatus.ATENCAO,
    atenção: churn_status_enum_1.ChurnStatus.ATENCAO,
    risco: churn_status_enum_1.ChurnStatus.RISCO,
    sem_dados_suficientes: churn_status_enum_1.ChurnStatus.SEM_DADOS_SUFICIENTES,
    'sem dados suficientes': churn_status_enum_1.ChurnStatus.SEM_DADOS_SUFICIENTES,
};
let ChurnController = class ChurnController {
    constructor(orchestrator, configRepo, currentClassificationRepo, customerRepo, negotiationRepo, userRepo) {
        this.orchestrator = orchestrator;
        this.configRepo = configRepo;
        this.currentClassificationRepo = currentClassificationRepo;
        this.customerRepo = customerRepo;
        this.negotiationRepo = negotiationRepo;
        this.userRepo = userRepo;
    }
    async runBatch() {
        return await this.orchestrator.runBatch();
    }
    async dashboard(status, page = 1, limit = 50) {
        const currentPage = Math.max(Number(page) || 1, 1);
        const take = Math.min(Math.max(Number(limit) || 50, 1), 100);
        const skip = (currentPage - 1) * take;
        const normalizedStatus = this.normalizeStatus(status);
        const [data, total] = await this.currentClassificationRepo.findAndCount({
            where: normalizedStatus ? { status: normalizedStatus } : {},
            order: { calculatedAt: 'DESC' },
            take,
            skip,
        });
        const statusCounts = await this.currentClassificationRepo
            .createQueryBuilder('classification')
            .select('classification.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('classification.status')
            .getRawMany();
        const customerIds = data.map((item) => item.customerId);
        const customers = customerIds.length
            ? await this.customerRepo.find({
                where: { id: (0, typeorm_2.In)(customerIds) },
                select: { id: true, displayName: true },
            })
            : [];
        const customerNameById = new Map(customers.map((customer) => [customer.id, customer.displayName]));
        return {
            summary: this.buildSummary(statusCounts),
            indicatorHeaders: this.getIndicatorHeaders(),
            data: data.map((item) => ({
                customerId: item.customerId,
                customerName: customerNameById.get(item.customerId) ?? null,
                status: item.status,
                statusLabel: this.getStatusLabel(item.status),
                score: item.score,
                indicators: this.formatIndicators(item.reasons),
                calculatedAt: item.calculatedAt,
                ruleVersion: item.ruleVersion,
                updatedAt: item.updatedAt,
            })),
            pagination: {
                page: currentPage,
                limit: take,
                total,
                totalPages: Math.ceil(total / take),
            },
        };
    }
    async getCustomerClassification(customerId) {
        const result = await this.orchestrator.runSingle(customerId);
        const configEntity = await this.configRepo.getActiveConfiguration();
        return {
            customerId,
            status: result.status,
            statusLabel: this.getStatusLabel(result.status),
            score: result.score ?? null,
            indicatorHeaders: this.getIndicatorHeaders(),
            indicators: this.formatIndicators(result.reasons),
            calculatedAt: new Date(),
            ruleVersion: configEntity?.version ?? null,
        };
    }
    async seedDevData(reset) {
        if (process.env.NODE_ENV === 'production') {
            throw new common_1.BadRequestException('Seed temporario de churn indisponivel em producao.');
        }
        const seedKey = 'churn-dev-seed-v1';
        const shouldReset = ['1', 'true', 'yes', 'sim'].includes(String(reset ?? '').toLowerCase());
        const seededCustomers = await this.customerRepo.find({
            where: { displayName: (0, typeorm_2.In)(this.getSeedCustomerNames()) },
            select: { id: true, displayName: true },
        });
        if (shouldReset) {
            const customerIds = seededCustomers.map((customer) => customer.id);
            await this.negotiationRepo
                .createQueryBuilder()
                .delete()
                .where("payload->>'seedKey' = :seedKey", { seedKey })
                .execute();
            if (customerIds.length) {
                await this.currentClassificationRepo.delete({
                    customerId: (0, typeorm_2.In)(customerIds),
                });
                await this.customerRepo.delete({ id: (0, typeorm_2.In)(customerIds) });
            }
        }
        else if (seededCustomers.length) {
            throw new common_1.BadRequestException('Seed de churn ja existe. Use POST /churn/dev/seed?reset=true para recriar.');
        }
        const user = await this.userRepo.findOne({
            where: {},
            select: { id: true },
            order: { createdAt: 'ASC' },
        });
        if (!user) {
            throw new common_1.BadRequestException('Crie pelo menos um usuario antes de rodar o seed de churn.');
        }
        const scenarios = [
            {
                label: 'Estabilidade',
                customerName: 'Seed Churn - Cliente Estavel',
                orders: [
                    { daysAgo: 170, total: 1000, skus: ['DIESEL-S10', 'ARLA-32'] },
                    { daysAgo: 140, total: 1000, skus: ['DIESEL-S10'] },
                    { daysAgo: 110, total: 1000, skus: ['DIESEL-S500'] },
                    { daysAgo: 80, total: 1000, skus: ['DIESEL-S10', 'ARLA-32'] },
                    { daysAgo: 50, total: 1000, skus: ['DIESEL-S10'] },
                    { daysAgo: 20, total: 1000, skus: ['DIESEL-S500'] },
                ],
            },
            {
                label: 'Risco',
                customerName: 'Seed Churn - Cliente em Risco',
                orders: [
                    { daysAgo: 170, total: 2000, skus: ['DIESEL-S10', 'ARLA-32'] },
                    { daysAgo: 145, total: 2000, skus: ['DIESEL-S500'] },
                    { daysAgo: 120, total: 2000, skus: ['GASOLINA'] },
                    { daysAgo: 80, total: 400, skus: ['DIESEL-S10'] },
                ],
            },
            {
                label: 'Atencao',
                customerName: 'Seed Churn - Cliente Atencao',
                orders: [
                    { daysAgo: 170, total: 1000, skus: ['DIESEL-S10', 'ARLA-32'] },
                    { daysAgo: 140, total: 1000, skus: ['DIESEL-S10'] },
                    { daysAgo: 110, total: 1000, skus: ['DIESEL-S500'] },
                    { daysAgo: 80, total: 800, skus: ['DIESEL-S10', 'ARLA-32'] },
                    { daysAgo: 50, total: 800, skus: ['DIESEL-S10'] },
                    { daysAgo: 20, total: 800, skus: ['DIESEL-S500'] },
                ],
            },
            {
                label: 'Sem dados suficientes',
                customerName: 'Seed Churn - Cliente Novo',
                orders: [
                    { daysAgo: 60, total: 1200, skus: ['DIESEL-S10'] },
                    { daysAgo: 25, total: 1300, skus: ['DIESEL-S10', 'ARLA-32'] },
                ],
            },
        ];
        const createdCustomers = [];
        for (const scenario of scenarios) {
            const customer = await this.customerRepo.save(this.customerRepo.create({
                kind: entities_1.CustomerKind.COMPANY,
                displayName: scenario.customerName,
                isActive: true,
                createdById: user.id,
            }));
            createdCustomers.push({
                id: customer.id,
                name: customer.displayName,
                expected: scenario.label,
            });
            for (const order of scenario.orders) {
                await this.negotiationRepo.save(this.negotiationRepo.create({
                    status: 'concluded',
                    customerId: customer.id,
                    stageId: null,
                    createdById: user.id,
                    createdAt: this.daysAgo(order.daysAgo),
                    payload: {
                        seedKey,
                        scenario: scenario.label,
                        customerId: customer.id,
                        total: order.total,
                        items: order.skus.map((sku) => ({ sku })),
                    },
                }));
            }
        }
        return {
            message: 'Seed temporario de churn criado. Agora rode POST /churn/run e consulte GET /churn/dashboard.',
            seedKey,
            resetApplied: shouldReset,
            customers: createdCustomers,
            nextRequests: [
                'POST /churn/run',
                'GET /churn/dashboard?limit=100',
                'GET /churn/customer/:customerId',
            ],
        };
    }
    normalizeStatus(status) {
        const key = status?.trim().toLowerCase();
        if (!key)
            return undefined;
        return CHURN_STATUS_QUERY_MAP[key];
    }
    formatIndicators(indicators) {
        const parsed = this.parseIndicators(indicators);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return parsed;
        }
        return Object.fromEntries(Object.entries(parsed).map(([key, value]) => [
            key,
            {
                ...value,
                stateLabel: this.getIndicatorStateLabel(value?.state),
            },
        ]));
    }
    getIndicatorHeaders() {
        return {
            volume: 'Volume comprado',
            frequency: 'Frequencia de compras',
            interval: 'Intervalo entre compras',
            mix: 'Diversidade de produtos comprados',
        };
    }
    parseIndicators(indicators) {
        if (typeof indicators !== 'string')
            return indicators;
        try {
            return JSON.parse(indicators);
        }
        catch {
            return indicators;
        }
    }
    getIndicatorStateLabel(state) {
        const labels = {
            ok: 'Dentro do esperado',
            atenção: 'Ponto de atencao',
            crítico: 'Risco critico',
            neutro: 'Sem dados suficientes',
        };
        return labels[state ?? ''] ?? state ?? 'Desconhecido';
    }
    getStatusLabel(status) {
        const labels = {
            estabilidade: 'Cliente estavel',
            atenção: 'Cliente em atencao',
            risco: 'Cliente em risco',
            'sem dados suficientes': 'Sem dados suficientes',
        };
        return labels[status ?? ''] ?? status ?? 'Desconhecido';
    }
    daysAgo(days) {
        return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    }
    getSeedCustomerNames() {
        return [
            'Seed Churn - Cliente Estavel',
            'Seed Churn - Cliente em Risco',
            'Seed Churn - Cliente Atencao',
            'Seed Churn - Cliente Novo',
        ];
    }
    buildSummary(statusCounts) {
        const counts = new Map(statusCounts.map((item) => [item.status, Number(item.count)]));
        const risco = counts.get(churn_status_enum_1.ChurnStatus.RISCO) ?? 0;
        const atencao = counts.get(churn_status_enum_1.ChurnStatus.ATENCAO) ?? 0;
        const estabilidade = counts.get(churn_status_enum_1.ChurnStatus.ESTABILIDADE) ?? 0;
        const semDadosSuficientes = counts.get(churn_status_enum_1.ChurnStatus.SEM_DADOS_SUFICIENTES) ?? 0;
        return {
            total: risco + atencao + estabilidade + semDadosSuficientes,
            risco,
            atencao,
            estabilidade,
            semDadosSuficientes,
        };
    }
};
exports.ChurnController = ChurnController;
__decorate([
    (0, common_1.Post)('run'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ChurnController.prototype, "runBatch", null);
__decorate([
    (0, common_1.Get)('dashboard'),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ChurnController.prototype, "dashboard", null);
__decorate([
    (0, common_1.Get)('customer/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChurnController.prototype, "getCustomerClassification", null);
__decorate([
    (0, common_1.Post)('dev/seed'),
    __param(0, (0, common_1.Query)('reset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChurnController.prototype, "seedDevData", null);
exports.ChurnController = ChurnController = __decorate([
    (0, common_1.Controller)('churn'),
    __param(2, (0, typeorm_1.InjectRepository)(current_classification_entity_1.CurrentClassification)),
    __param(3, (0, typeorm_1.InjectRepository)(entities_1.Customer)),
    __param(4, (0, typeorm_1.InjectRepository)(negotiation_entity_1.Negotiation)),
    __param(5, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [orchestrator_service_1.OrchestratorService,
        configuration_repository_1.ConfigurationRepository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ChurnController);
//# sourceMappingURL=churn.controller.js.map