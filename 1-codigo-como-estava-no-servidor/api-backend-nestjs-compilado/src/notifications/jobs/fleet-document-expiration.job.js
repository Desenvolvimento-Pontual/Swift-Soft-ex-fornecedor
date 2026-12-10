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
var FleetDocumentExpirationJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FleetDocumentExpirationJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_entity_1 = require("../notification.entity");
const user_entity_1 = require("../../administration/users/user.entity");
const rule_entity_1 = require("../../administration/rules/rule.entity");
const role_rule_entity_1 = require("../../administration/roles/role-rule.entity");
const user_rule_entity_1 = require("../../administration/users/user-rule.entity");
const fleet_truck_documents_entity_1 = require("../../logistics/fleet/trucks/truck-documents/entities/fleet-truck-documents.entity");
const fleet_driver_document_entity_1 = require("../../logistics/fleet/trucks/driver-documents/entities/fleet-driver-document.entity");
const notifications_service_1 = require("../notifications.service");
let FleetDocumentExpirationJob = FleetDocumentExpirationJob_1 = class FleetDocumentExpirationJob {
    constructor(notificationRepo, userRepo, truckDocRepo, driverDocRepo, notificationsService) {
        this.notificationRepo = notificationRepo;
        this.userRepo = userRepo;
        this.truckDocRepo = truckDocRepo;
        this.driverDocRepo = driverDocRepo;
        this.notificationsService = notificationsService;
        this.logger = new common_1.Logger(FleetDocumentExpirationJob_1.name);
        this.superRule = process.env.SUPER_RULE ?? 'administrator';
        this.recipientRules = [
            'fleet.drivers.driver',
            'fleet.logistics.read',
            this.superRule,
        ];
    }
    toDateOnly(date) {
        return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    }
    daysUntil(expirationDate) {
        const today = this.toDateOnly(new Date());
        const exp = this.toDateOnly(new Date(expirationDate));
        return Math.floor((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    }
    async recipientUserIds(companyId) {
        const rows = await this.userRepo
            .createQueryBuilder('u')
            .leftJoin(role_rule_entity_1.RoleRule, 'rr', 'rr.roleId = u.roleId')
            .leftJoin(rule_entity_1.Rule, 'rrule', 'rrule.id = rr.ruleId AND rrule.deletedAt IS NULL')
            .leftJoin(user_rule_entity_1.UserRule, 'ur', 'ur.userId = u.id AND ur.revokedAt IS NULL AND (ur.expiresAt IS NULL OR ur.expiresAt > NOW())')
            .leftJoin(rule_entity_1.Rule, 'urule', 'urule.id = ur.ruleId AND urule.deletedAt IS NULL')
            .where('u.companyId = :companyId', { companyId })
            .andWhere('u.deletedAt IS NULL')
            .andWhere('(rrule.name IN (:...rules) OR urule.name IN (:...rules))', {
            rules: this.recipientRules,
        })
            .select('DISTINCT u.id', 'id')
            .getRawMany();
        return rows.map((r) => r.id);
    }
    async alreadyNotifiedToday(userIds, entity, registerId) {
        if (!userIds.length)
            return new Set();
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const rows = await this.notificationRepo.find({
            where: {
                userId: (0, typeorm_2.In)(userIds),
                entity,
                registerId,
                deletedAt: null,
            },
            select: { userId: true, createdAt: true },
        });
        return new Set(rows
            .filter((n) => n.createdAt && n.createdAt >= startOfDay)
            .map((n) => n.userId));
    }
    buildMessage(days, label) {
        if (days < 0)
            return `${label} está vencido há ${Math.abs(days)} dia(s).`;
        if (days === 0)
            return `${label} vence hoje.`;
        return `${label} vence em ${days} dia(s).`;
    }
    async notifyFleetDocumentExpiration() {
        try {
            const truckDocs = await this.truckDocRepo
                .createQueryBuilder('td')
                .leftJoinAndSelect('td.truck', 'truck')
                .where('td.deletedAt IS NULL')
                .andWhere('td.expirationDate IS NOT NULL')
                .andWhere("td.expirationDate <= CURRENT_DATE + INTERVAL '30 days'")
                .getMany();
            for (const doc of truckDocs) {
                const expirationDate = doc.expirationDate;
                const companyId = doc.truck?.companyId;
                if (!expirationDate || !companyId)
                    continue;
                const days = this.daysUntil(expirationDate);
                const recipients = await this.recipientUserIds(companyId);
                const already = await this.alreadyNotifiedToday(recipients, 'fleet.truck_document.expiration', doc.id);
                const missing = recipients.filter((id) => !already.has(id));
                if (!missing.length)
                    continue;
                const label = `Documento de caminhão ${doc.documentNumber ?? ''}`.trim();
                const truckLabel = doc.truck?.plate
                    ? ` (placa ${doc.truck.plate})`
                    : '';
                await this.notificationsService.createMany(missing, 'Alerta de vencimento de documento de caminhão', `${this.buildMessage(days, label)}${truckLabel}`, 'fleet.truck_document.expiration', doc.id);
            }
            const driverDocs = await this.driverDocRepo
                .createQueryBuilder('dd')
                .leftJoinAndSelect('dd.driver', 'driver')
                .where('dd.deletedAt IS NULL')
                .andWhere('dd.expirationDate IS NOT NULL')
                .andWhere("dd.expirationDate <= CURRENT_DATE + INTERVAL '30 days'")
                .getMany();
            for (const doc of driverDocs) {
                const expirationDate = doc.expirationDate;
                const companyId = doc.driver?.companyId;
                if (!expirationDate || !companyId)
                    continue;
                const days = this.daysUntil(expirationDate);
                const recipients = await this.recipientUserIds(companyId);
                const already = await this.alreadyNotifiedToday(recipients, 'fleet.driver_document.expiration', doc.id);
                const missing = recipients.filter((id) => !already.has(id));
                if (!missing.length)
                    continue;
                const driverName = doc.driver?.name
                    ? ` de ${doc.driver.name}`
                    : '';
                const label = `Documento ${doc.title}${driverName}`;
                await this.notificationsService.createMany(missing, 'Alerta de vencimento de documento de motorista', this.buildMessage(days, label), 'fleet.driver_document.expiration', doc.id);
            }
        }
        catch (error) {
            this.logger.error(`Falha no job de vencimento de documentos de frota: ${error?.message ?? error}`);
        }
    }
};
exports.FleetDocumentExpirationJob = FleetDocumentExpirationJob;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_8AM),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FleetDocumentExpirationJob.prototype, "notifyFleetDocumentExpiration", null);
exports.FleetDocumentExpirationJob = FleetDocumentExpirationJob = FleetDocumentExpirationJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(fleet_truck_documents_entity_1.FleetTruckDocuments)),
    __param(3, (0, typeorm_1.InjectRepository)(fleet_driver_document_entity_1.FleetDriverDocument)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        notifications_service_1.NotificationsService])
], FleetDocumentExpirationJob);
//# sourceMappingURL=fleet-document-expiration.job.js.map