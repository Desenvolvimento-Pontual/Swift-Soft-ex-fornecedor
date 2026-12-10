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
var CommercialAlertsJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommercialAlertsJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const commercial_snapshot_entity_1 = require("../../snapshots/entities/commercial-snapshot.entity");
const customer_entity_1 = require("../../customers/entities/customer.entity");
const negotiation_entity_1 = require("../../negotiations/negotiation.entity");
const task_entity_1 = require("../entities/task.entity");
const commercial_metrics_refresh_job_1 = require("./commercial-metrics-refresh.job");
const NO_REPURCHASE_DAYS = 30;
const STALE_NEGOTIATION_DAYS = 7;
const FOLLOW_UP_LOOKBACK_DAYS = 14;
const VOLUME_DROP_THRESHOLD = 0.3;
const OPEN_TASK_STATUSES = [
    task_entity_1.TaskStatus.PENDING,
    task_entity_1.TaskStatus.IN_PROGRESS,
    task_entity_1.TaskStatus.SCHEDULED,
];
const CLOSED_NEGOTIATION_STATUSES = [
    'WON',
    'LOST',
    'CANCELED',
    'CONCLUDED',
    'won',
    'lost',
    'canceled',
    'concluded',
];
const ALERT_KEYS = {
    NO_REPURCHASE: 'commercial.no_repurchase',
    STALE_NEGOTIATION: 'commercial.stale_negotiation',
    FOLLOW_UP_NEEDED: 'commercial.follow_up_needed',
    VOLUME_DROP: 'commercial.volume_drop',
};
let CommercialAlertsJob = CommercialAlertsJob_1 = class CommercialAlertsJob {
    constructor(taskRepo, negotiationRepo, customerRepo, snapshotRepo, commercialMetricsRefreshJob) {
        this.taskRepo = taskRepo;
        this.negotiationRepo = negotiationRepo;
        this.customerRepo = customerRepo;
        this.snapshotRepo = snapshotRepo;
        this.commercialMetricsRefreshJob = commercialMetricsRefreshJob;
        this.logger = new common_1.Logger(CommercialAlertsJob_1.name);
    }
    async run() {
        this.logger.log('Iniciando verificacao de alertas comerciais.');
        await this.commercialMetricsRefreshJob.refresh();
        const results = await Promise.allSettled([
            this.alertNoRepurchase(),
            this.alertStaleNegotiations(),
            this.alertFollowUpNeeded(),
            this.alertVolumeDrop(),
        ]);
        results.forEach((result, index) => {
            if (result.status === 'rejected') {
                this.logger.error(`Alerta comercial ${index + 1} falhou: ${result.reason?.message ?? result.reason}`);
            }
        });
        this.logger.log('Verificacao de alertas comerciais finalizada.');
    }
    async alertNoRepurchase() {
        const threshold = this.daysAgo(NO_REPURCHASE_DAYS);
        const customers = await this.customerRepo.find({
            where: {
                lastPurchaseDate: (0, typeorm_2.Not)((0, typeorm_2.IsNull)()),
                deletedAt: null,
            },
        });
        let created = 0;
        const missingMetrics = await this.customerRepo.count({
            where: { lastPurchaseDate: (0, typeorm_2.IsNull)(), deletedAt: null },
        });
        for (const customer of customers) {
            if (!customer.lastPurchaseDate || customer.lastPurchaseDate >= threshold)
                continue;
            if (!customer.createdById)
                continue;
            const title = `Follow-up: cliente sem recompra - ${customer.displayName}`;
            const alreadyExists = await this.hasOpenTask({
                alertKey: ALERT_KEYS.NO_REPURCHASE,
                customerId: customer.id,
            });
            if (alreadyExists)
                continue;
            await this.createAlertTask({
                title,
                description: this.alertDescription(ALERT_KEYS.NO_REPURCHASE, `Cliente sem recompra ha ${this.daysBetween(customer.lastPurchaseDate, new Date())} dia(s).`),
                type: task_entity_1.TaskType.FOLLOW_UP,
                ownerId: customer.createdById,
                customer,
            });
            await this.createSnapshot({
                company: customer,
                daysSinceLastPurchase: this.daysBetween(customer.lastPurchaseDate, new Date()),
            });
            created += 1;
        }
        this.logger.debug(`Alerta cliente sem recompra criou ${created} tarefa(s).`);
        if (missingMetrics > 0) {
            this.logger.debug(`Alerta cliente sem recompra ignorou ${missingMetrics} cliente(s) sem lastPurchaseDate populado.`);
        }
    }
    async alertStaleNegotiations() {
        const threshold = this.daysAgo(STALE_NEGOTIATION_DAYS);
        const negotiations = await this.negotiationRepo.find({
            where: {
                status: (0, typeorm_2.Not)((0, typeorm_2.IsNull)()),
            },
            relations: ['stage', 'customer', 'createdBy'],
        });
        let created = 0;
        for (const negotiation of negotiations) {
            if (!negotiation.updatedAt || negotiation.updatedAt >= threshold)
                continue;
            if (CLOSED_NEGOTIATION_STATUSES.includes(negotiation.status))
                continue;
            const ownerId = negotiation.createdBy?.id ?? negotiation.createdById;
            if (!ownerId)
                continue;
            const title = `Follow-up: negociacao parada - ${this.negotiationLabel(negotiation)}`;
            const alreadyExists = await this.hasOpenTask({
                alertKey: ALERT_KEYS.STALE_NEGOTIATION,
                negotiationId: negotiation.id,
            });
            if (alreadyExists)
                continue;
            await this.createAlertTask({
                title,
                description: this.alertDescription(ALERT_KEYS.STALE_NEGOTIATION, `Negociacao sem atualizacao ha ${this.daysBetween(negotiation.updatedAt, new Date())} dia(s).`),
                type: task_entity_1.TaskType.FOLLOW_UP,
                ownerId,
                customer: negotiation.customer ?? null,
                negotiation,
            });
            await this.createSnapshot({
                company: negotiation.customer ?? null,
                negotiation,
                negotiationStage: negotiation.stage?.name ?? null,
                negotiationValue: this.resolveNegotiationValue(negotiation),
                daysSinceLastContact: this.daysBetween(negotiation.updatedAt, new Date()),
            });
            created += 1;
        }
        this.logger.debug(`Alerta negociacao parada criou ${created} tarefa(s).`);
    }
    async alertFollowUpNeeded() {
        const threshold = this.daysAgo(FOLLOW_UP_LOOKBACK_DAYS);
        const customers = await this.customerRepo.find({
            where: { deletedAt: null },
        });
        let created = 0;
        for (const customer of customers) {
            if (!customer.createdById)
                continue;
            const recentCompleted = await this.taskRepo
                .createQueryBuilder('task')
                .leftJoin('task.customer', 'customer')
                .where('customer.id = :customerId', { customerId: customer.id })
                .andWhere('task.type = :type', { type: task_entity_1.TaskType.FOLLOW_UP })
                .andWhere('task.status = :status', { status: task_entity_1.TaskStatus.COMPLETED })
                .andWhere('task.updatedAt >= :threshold', { threshold })
                .andWhere('task.deletedAt IS NULL')
                .getExists();
            if (recentCompleted)
                continue;
            const title = `Follow-up necessario - ${customer.displayName}`;
            const alreadyExists = await this.hasOpenTask({
                alertKey: ALERT_KEYS.FOLLOW_UP_NEEDED,
                customerId: customer.id,
            });
            if (alreadyExists)
                continue;
            await this.createAlertTask({
                title,
                description: this.alertDescription(ALERT_KEYS.FOLLOW_UP_NEEDED, 'Cliente sem follow-up concluido nos ultimos 14 dias.'),
                type: task_entity_1.TaskType.FOLLOW_UP,
                ownerId: customer.createdById,
                customer,
            });
            await this.createSnapshot({
                company: customer,
                openTasksCount: await this.openTasksCount({ customerId: customer.id }),
            });
            created += 1;
        }
        this.logger.debug(`Alerta necessidade de follow-up criou ${created} tarefa(s).`);
    }
    async alertVolumeDrop() {
        const customers = await this.customerRepo.find({
            where: { deletedAt: null },
        });
        let created = 0;
        let missingMetrics = 0;
        for (const customer of customers) {
            if (!customer.createdById)
                continue;
            const avgVolumePrev90Days = this.toNumber(customer.avgVolumePrev90Days);
            const avgVolumeLast90Days = this.toNumber(customer.avgVolumeLast90Days);
            if (avgVolumePrev90Days === null ||
                avgVolumeLast90Days === null ||
                avgVolumePrev90Days <= 0) {
                missingMetrics += 1;
                continue;
            }
            const dropPercent = (avgVolumePrev90Days - avgVolumeLast90Days) / avgVolumePrev90Days;
            if (dropPercent < VOLUME_DROP_THRESHOLD)
                continue;
            const title = `Queda de volume - ${customer.displayName}`;
            const alreadyExists = await this.hasOpenTask({
                alertKey: ALERT_KEYS.VOLUME_DROP,
                customerId: customer.id,
            });
            if (alreadyExists)
                continue;
            await this.createAlertTask({
                title,
                description: this.alertDescription(ALERT_KEYS.VOLUME_DROP, `Volume medio caiu ${(dropPercent * 100).toFixed(1)}% em relacao aos 90 dias anteriores.`),
                type: task_entity_1.TaskType.CALL,
                ownerId: customer.createdById,
                customer,
            });
            await this.createSnapshot({
                company: customer,
                avgVolumeLastNinetyDays: avgVolumeLast90Days,
                metadata: {
                    avgVolumePrev90Days,
                    dropPercent,
                },
            });
            created += 1;
        }
        this.logger.debug(`Alerta queda de volume criou ${created} tarefa(s).`);
        if (missingMetrics > 0) {
            this.logger.debug(`Alerta queda de volume ignorou ${missingMetrics} cliente(s) sem avgVolumeLast90Days/avgVolumePrev90Days populados.`);
        }
    }
    async hasOpenTask(params) {
        const qb = this.taskRepo
            .createQueryBuilder('task')
            .leftJoin('task.customer', 'customer')
            .leftJoin('task.negotiation', 'negotiation')
            .where('task.deletedAt IS NULL')
            .andWhere('task.status IN (:...statuses)', {
            statuses: OPEN_TASK_STATUSES,
        })
            .andWhere('task.description ILIKE :alertKey', {
            alertKey: `%alert:${params.alertKey}%`,
        });
        if (params.customerId) {
            qb.andWhere('customer.id = :customerId', {
                customerId: params.customerId,
            });
        }
        if (params.negotiationId) {
            qb.andWhere('negotiation.id = :negotiationId', {
                negotiationId: params.negotiationId,
            });
        }
        return qb.getExists();
    }
    async createAlertTask(params) {
        const task = this.taskRepo.create({
            title: params.title,
            description: params.description,
            type: params.type,
            status: task_entity_1.TaskStatus.PENDING,
            scheduledDate: new Date(),
            owner: { id: params.ownerId },
            customer: params.customer ?? null,
            negotiation: params.negotiation ?? null,
        });
        return this.taskRepo.save(task);
    }
    async createSnapshot(params) {
        const openTasksCount = params.openTasksCount ??
            (await this.openTasksCount({
                customerId: params.company?.id,
                negotiationId: params.negotiation?.id,
            }));
        const snapshot = this.snapshotRepo.create({
            trigger: commercial_snapshot_entity_1.SnapshotTrigger.ALERT_GENERATED,
            company: params.company ?? null,
            negotiation: params.negotiation ?? null,
            generatedBy: null,
            negotiationStage: params.negotiationStage ?? null,
            negotiationValue: params.negotiationValue ?? null,
            avgVolumeLastNinetyDays: params.avgVolumeLastNinetyDays ?? null,
            daysSinceLastPurchase: params.daysSinceLastPurchase ?? null,
            daysSinceLastContact: params.daysSinceLastContact ?? null,
            openTasksCount,
            metadata: params.metadata ?? null,
        });
        return this.snapshotRepo.save(snapshot);
    }
    async openTasksCount(params) {
        const qb = this.taskRepo
            .createQueryBuilder('task')
            .leftJoin('task.customer', 'customer')
            .leftJoin('task.negotiation', 'negotiation')
            .where('task.deletedAt IS NULL')
            .andWhere('task.status IN (:...statuses)', {
            statuses: OPEN_TASK_STATUSES,
        });
        qb.andWhere(new typeorm_2.Brackets((where) => {
            if (params.customerId) {
                where.orWhere('customer.id = :customerId', {
                    customerId: params.customerId,
                });
            }
            if (params.negotiationId) {
                where.orWhere('negotiation.id = :negotiationId', {
                    negotiationId: params.negotiationId,
                });
            }
        }));
        if (!params.customerId && !params.negotiationId)
            return null;
        return qb.getCount();
    }
    resolveNegotiationValue(negotiation) {
        const payload = negotiation.payload && typeof negotiation.payload === 'object'
            ? negotiation.payload
            : {};
        for (const key of [
            'negotiationValue',
            'netRevenue',
            'revenue',
            'totalRevenue',
            'valorTotal',
            'totalValue',
            'value',
        ]) {
            const value = this.toNumber(payload[key]);
            if (value !== null)
                return value;
        }
        return null;
    }
    negotiationLabel(negotiation) {
        return negotiation.customer?.displayName ?? negotiation.id;
    }
    alertDescription(alertKey, description) {
        return `[alert:${alertKey}] ${description}`;
    }
    daysAgo(days) {
        const date = new Date();
        date.setDate(date.getDate() - days);
        return date;
    }
    daysBetween(from, to) {
        return Math.floor((this.startOfDay(to).getTime() - this.startOfDay(from).getTime()) /
            (1000 * 60 * 60 * 24));
    }
    startOfDay(date) {
        const result = new Date(date);
        result.setHours(0, 0, 0, 0);
        return result;
    }
    toNumber(value) {
        if (typeof value === 'number')
            return Number.isFinite(value) ? value : null;
        if (typeof value === 'string' && value.trim()) {
            const parsed = Number(value.replace(',', '.'));
            return Number.isFinite(parsed) ? parsed : null;
        }
        return null;
    }
};
exports.CommercialAlertsJob = CommercialAlertsJob;
__decorate([
    (0, schedule_1.Cron)('0 7 * * 1-5'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CommercialAlertsJob.prototype, "run", null);
exports.CommercialAlertsJob = CommercialAlertsJob = CommercialAlertsJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(task_entity_1.Task)),
    __param(1, (0, typeorm_1.InjectRepository)(negotiation_entity_1.Negotiation)),
    __param(2, (0, typeorm_1.InjectRepository)(customer_entity_1.Customer)),
    __param(3, (0, typeorm_1.InjectRepository)(commercial_snapshot_entity_1.CommercialSnapshot)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        commercial_metrics_refresh_job_1.CommercialMetricsRefreshJob])
], CommercialAlertsJob);
//# sourceMappingURL=commercial-alerts.job.js.map