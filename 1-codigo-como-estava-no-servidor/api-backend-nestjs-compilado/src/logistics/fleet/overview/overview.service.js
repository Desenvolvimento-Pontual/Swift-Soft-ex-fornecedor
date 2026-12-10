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
exports.FleetOverviewService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../../administration/users/user.entity");
const rule_entity_1 = require("../../../administration/rules/rule.entity");
const user_rule_entity_1 = require("../../../administration/users/user-rule.entity");
const role_rule_entity_1 = require("../../../administration/roles/role-rule.entity");
const fleet_carrier_entity_1 = require("../carriers/entities/fleet-carrier.entity");
const fleet_entity_1 = require("../fleets/entities/fleet.entity");
const fleet_truck_entity_1 = require("../trucks/entities/fleet_truck.entity");
const fleet_truck_documents_entity_1 = require("../trucks/truck-documents/entities/fleet-truck-documents.entity");
const fleet_driver_document_entity_1 = require("../trucks/driver-documents/entities/fleet-driver-document.entity");
const fleet_tank_entity_1 = require("../tanks/entities/fleet-tank.entity");
const fleet_compartment_entity_1 = require("../compartments/entities/fleet_compartment.entity");
const fleet_tire_entity_1 = require("../tire/entities/fleet-tire.entity");
let FleetOverviewService = class FleetOverviewService {
    constructor(userRepo, ruleRepo, userRuleRepo, roleRuleRepo, carrierRepo, fleetRepo, truckRepo, truckDocRepo, driverDocRepo, tankRepo, compartmentRepo, tireRepo, i18n) {
        this.userRepo = userRepo;
        this.ruleRepo = ruleRepo;
        this.userRuleRepo = userRuleRepo;
        this.roleRuleRepo = roleRuleRepo;
        this.carrierRepo = carrierRepo;
        this.fleetRepo = fleetRepo;
        this.truckRepo = truckRepo;
        this.truckDocRepo = truckDocRepo;
        this.driverDocRepo = driverDocRepo;
        this.tankRepo = tankRepo;
        this.compartmentRepo = compartmentRepo;
        this.tireRepo = tireRepo;
        this.i18n = i18n;
        this.DRIVER_RULE_NAME = 'fleet.drivers.driver';
    }
    getLang() {
        return nestjs_i18n_1.I18nContext.current()?.lang;
    }
    async requesterCompanyId(requesterId) {
        const me = await this.userRepo.findOne({
            where: { id: requesterId, deletedAt: null },
            select: { companyId: true },
        });
        return me?.companyId ?? null;
    }
    async listAll(query, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        const [carriers, fleets, trucks, tanks, compartments, tires, truckDocs, driverDocs, drivers,] = await Promise.all([
            this.carrierRepo.find({ where: { companyId, deletedAt: null } }),
            this.fleetRepo.find({ where: { companyId, deletedAt: null } }),
            this.truckRepo.find({ where: { companyId, deletedAt: null } }),
            this.tankRepo.find({ where: { companyId, deletedAt: null } }),
            this.compartmentRepo.find({
                where: { companyId, deletedAt: null },
            }),
            this.tireRepo.find({ where: { companyId, deletedAt: null } }),
            this.truckDocRepo
                .createQueryBuilder('td')
                .leftJoinAndSelect('td.truck', 'truck')
                .where('td.deletedAt IS NULL')
                .andWhere('truck.companyId = :companyId', { companyId })
                .getMany(),
            this.driverDocRepo
                .createQueryBuilder('dd')
                .leftJoinAndSelect('dd.driver', 'driver')
                .where('dd.deletedAt IS NULL')
                .andWhere('driver.companyId = :companyId', { companyId })
                .getMany(),
            this.userRepo
                .createQueryBuilder('u')
                .leftJoin(role_rule_entity_1.RoleRule, 'rr', 'rr.roleId = u.roleId')
                .leftJoin(rule_entity_1.Rule, 'rrule', 'rrule.id = rr.ruleId')
                .leftJoin(user_rule_entity_1.UserRule, 'ur', 'ur.userId = u.id AND ur.revokedAt IS NULL AND (ur.expiresAt IS NULL OR ur.expiresAt > NOW())')
                .leftJoin(rule_entity_1.Rule, 'urule', 'urule.id = ur.ruleId')
                .where('u.companyId = :companyId', { companyId })
                .andWhere('u.deletedAt IS NULL')
                .andWhere('(rrule.name = :driverRule OR urule.name = :driverRule)', {
                driverRule: this.DRIVER_RULE_NAME,
            })
                .distinct(true)
                .getMany(),
        ]);
        const items = [
            ...carriers.map((c) => ({
                id: c.id,
                type: 'carrier',
                title: c.razaoSocial ?? 'Transportadora',
                subtitle: c.cnpj,
                status: c.status,
                reference: c.rntrc,
                expirationDate: c.contractEndDate,
                createdAt: c.createdAt,
                data: c,
            })),
            ...fleets.map((f) => ({
                id: f.id,
                type: 'fleet',
                title: f.name ?? 'Frota',
                subtitle: f.type,
                status: f.status,
                reference: f.carrierId,
                expirationDate: null,
                createdAt: f.createdAt,
                data: f,
            })),
            ...trucks.map((t) => ({
                id: t.id,
                type: 'truck',
                title: t.name ?? t.plate ?? 'Caminhão',
                subtitle: t.plate ?? null,
                status: t.status,
                reference: t.driverUserId,
                expirationDate: null,
                createdAt: t.createdAt,
                data: t,
            })),
            ...tanks.map((t) => ({
                id: t.id,
                type: 'tank',
                title: t.name ?? 'Tanque',
                subtitle: t.identifier,
                status: t.status,
                reference: t.truckId,
                expirationDate: null,
                createdAt: t.createdAt,
                data: t,
            })),
            ...compartments.map((c) => ({
                id: c.id,
                type: 'compartment',
                title: c.name ?? `Compartimento ${c.sequence ?? ''}`.trim(),
                subtitle: c.sequence ? `Sequência ${c.sequence}` : null,
                status: null,
                reference: c.tankId,
                expirationDate: null,
                createdAt: c.createdAt,
                data: c,
            })),
            ...tires.map((t) => ({
                id: t.id,
                type: 'tire',
                title: t.code ?? t.serialNumber ?? 'Pneu',
                subtitle: t.brand ?? t.model ?? null,
                status: t.status,
                reference: t.truckId,
                expirationDate: null,
                createdAt: t.createdAt,
                data: t,
            })),
            ...truckDocs.map((d) => ({
                id: d.id,
                type: 'truck_document',
                title: d.documentNumber ?? 'Documento de caminhão',
                subtitle: d.truck?.plate ?? null,
                status: d.status,
                reference: d.truckId,
                expirationDate: d.expirationDate,
                createdAt: d.createdAt,
                data: d,
            })),
            ...driverDocs.map((d) => ({
                id: d.id,
                type: 'driver_document',
                title: d.title ?? 'Documento de motorista',
                subtitle: d.type,
                status: null,
                reference: d.driverUserId,
                expirationDate: d.expirationDate,
                createdAt: d.createdAt,
                data: d,
            })),
            ...drivers.map((d) => ({
                id: d.id,
                type: 'driver',
                title: d.name,
                subtitle: d.email,
                status: null,
                reference: d.id,
                expirationDate: null,
                createdAt: d.createdAt,
                data: d,
            })),
        ];
        const filteredByType = query.itemType
            ? items.filter((i) => i.type === query.itemType)
            : items;
        const search = query.search?.trim().toLowerCase();
        const filtered = search
            ? filteredByType.filter((i) => [i.title, i.subtitle, i.status, i.reference]
                .filter(Boolean)
                .some((f) => String(f).toLowerCase().includes(search)))
            : filteredByType;
        const sorted = filtered.sort((a, b) => {
            const av = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const bv = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return query.sortOrder === 'asc' ? av - bv : bv - av;
        });
        const page = query.page ?? 1;
        const limit = query.limit ?? 50;
        const total = sorted.length;
        const totalPages = Math.ceil(total / limit) || 1;
        const data = sorted.slice((page - 1) * limit, (page - 1) * limit + limit);
        return {
            message: data.length > 0
                ? 'Listagem consolidada de logística realizada com sucesso.'
                : 'Nenhum item encontrado na listagem consolidada de logística.',
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        };
    }
};
exports.FleetOverviewService = FleetOverviewService;
exports.FleetOverviewService = FleetOverviewService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(rule_entity_1.Rule)),
    __param(2, (0, typeorm_1.InjectRepository)(user_rule_entity_1.UserRule)),
    __param(3, (0, typeorm_1.InjectRepository)(role_rule_entity_1.RoleRule)),
    __param(4, (0, typeorm_1.InjectRepository)(fleet_carrier_entity_1.FleetCarrier)),
    __param(5, (0, typeorm_1.InjectRepository)(fleet_entity_1.Fleet)),
    __param(6, (0, typeorm_1.InjectRepository)(fleet_truck_entity_1.FleetTruck)),
    __param(7, (0, typeorm_1.InjectRepository)(fleet_truck_documents_entity_1.FleetTruckDocuments)),
    __param(8, (0, typeorm_1.InjectRepository)(fleet_driver_document_entity_1.FleetDriverDocument)),
    __param(9, (0, typeorm_1.InjectRepository)(fleet_tank_entity_1.FleetTank)),
    __param(10, (0, typeorm_1.InjectRepository)(fleet_compartment_entity_1.FleetCompartment)),
    __param(11, (0, typeorm_1.InjectRepository)(fleet_tire_entity_1.FleetTire)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], FleetOverviewService);
//# sourceMappingURL=overview.service.js.map