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
exports.TrucksService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const fleet_truck_entity_1 = require("./entities/fleet_truck.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
const user_rule_entity_1 = require("../../../administration/users/user-rule.entity");
const rule_entity_1 = require("../../../administration/rules/rule.entity");
const role_rule_entity_1 = require("../../../administration/roles/role-rule.entity");
const fleet_entity_1 = require("../fleets/entities/fleet.entity");
let TrucksService = class TrucksService {
    constructor(truckRepo, userRepo, userRuleRepo, fleetRepo, i18n) {
        this.truckRepo = truckRepo;
        this.userRepo = userRepo;
        this.userRuleRepo = userRuleRepo;
        this.fleetRepo = fleetRepo;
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
    async validateDriverUser(driverUserId, companyId, lang) {
        if (!driverUserId)
            return null;
        const driver = await this.userRepo.findOne({
            where: { id: driverUserId, companyId, deletedAt: null },
            select: { id: true, name: true, email: true },
        });
        if (!driver) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const hasDriverRuleByExtraRule = await this.userRuleRepo
            .createQueryBuilder('ur')
            .innerJoin(rule_entity_1.Rule, 'r', 'r.id = ur.ruleId AND r.deletedAt IS NULL')
            .where('ur.userId = :userId', { userId: driverUserId })
            .andWhere('ur.revokedAt IS NULL')
            .andWhere('(ur.expiresAt IS NULL OR ur.expiresAt > NOW())')
            .andWhere('r.name = :ruleName', { ruleName: this.DRIVER_RULE_NAME })
            .getExists();
        const hasDriverRuleByRole = await this.userRepo
            .createQueryBuilder('u')
            .innerJoin(role_rule_entity_1.RoleRule, 'rr', 'rr.roleId = u.roleId')
            .innerJoin(rule_entity_1.Rule, 'r', 'r.id = rr.ruleId AND r.deletedAt IS NULL')
            .where('u.id = :userId', { userId: driverUserId })
            .andWhere('u.deletedAt IS NULL')
            .andWhere('r.name = :ruleName', { ruleName: this.DRIVER_RULE_NAME })
            .getExists();
        const hasDriverRule = hasDriverRuleByExtraRule || hasDriverRuleByRole;
        if (!hasDriverRule) {
            throw new common_1.ConflictException('Usuário não possui regra de motorista.');
        }
        return driver;
    }
    async validateFleet(fleetId, companyId, lang) {
        if (!fleetId)
            return null;
        const fleet = await this.fleetRepo.findOne({
            where: { id: fleetId, companyId, deletedAt: null },
            select: { id: true, name: true },
        });
        if (!fleet) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        return fleet;
    }
    async create(data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        try {
            const truck = this.truckRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                name: data.nome ??
                    (data.placa
                        ? `Caminhão ${data.placa}`
                        : 'Caminhão'),
                plate: data.placa ?? null,
                description: data.descricao ?? null,
                status: data.status ?? null,
                statusReason: data.statusReason ?? null,
                fleetId: typeof data.fleetId === 'undefined'
                    ? null
                    : (data.fleetId ?? null),
                driverUserId: typeof data.driverUserId === 'undefined'
                    ? null
                    : (data.driverUserId ?? null),
            });
            await this.validateFleet(truck.fleetId, companyId, lang);
            await this.validateDriverUser(truck.driverUserId, companyId, lang);
            const row = await this.truckRepo.save(truck);
            return {
                message: await this.i18n.translate('trucks.created', { lang }),
                data: row,
            };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('common.field_already_exists', {
                    lang,
                    args: { field: 'Caminhão' },
                }));
            }
            throw error;
        }
    }
    async list(query, requesterId) {
        const lang = this.getLang();
        const { page = 1, limit = 10, nome, name, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const nameFilter = nome ?? name;
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.truckRepo
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.company', 'c')
            .leftJoinAndSelect('t.driver', 'driver')
            .where('t.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('t.companyId = :cid', { cid: companyId });
        }
        if (nameFilter) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('t.name ILIKE :name', { name: `%${nameFilter}%` });
            }));
        }
        const orderMap = {
            createdAt: 't.createdAt',
            name: 't.name',
            status: 't.status',
        };
        qb.orderBy(orderMap[sortBy] ?? 't.createdAt', (sortOrder || 'desc').toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            message: rows.length > 0
                ? await this.i18n.translate('trucks.listed', { lang })
                : await this.i18n.translate('trucks.empty', { lang }),
            data: rows,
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
    async findOne(id, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const row = await this.truckRepo.findOne({ where });
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        return {
            message: await this.i18n.translate('trucks.found', { lang }),
            data: row,
        };
    }
    async update(id, data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.truckRepo.findOne({ where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        try {
            const nextDriverUserId = typeof data.driverUserId === 'undefined'
                ? existing.driverUserId
                : (data.driverUserId ?? null);
            const nextFleetId = typeof data.fleetId === 'undefined'
                ? existing.fleetId
                : (data.fleetId ?? null);
            await this.validateFleet(nextFleetId, companyId, lang);
            await this.validateDriverUser(nextDriverUserId, companyId, lang);
            await this.truckRepo.update({ id: existing.id }, {
                name: data.nome ?? existing.name,
                plate: typeof data.placa === 'undefined'
                    ? existing.plate
                    : (data.placa ?? null),
                description: typeof data.descricao === 'undefined'
                    ? existing.description
                    : (data.descricao ?? null),
                status: typeof data.status === 'undefined'
                    ? existing.status
                    : (data.status ?? null),
                statusReason: typeof data.statusReason === 'undefined'
                    ? existing.statusReason
                    : (data.statusReason ?? null),
                fleetId: typeof data.fleetId === 'undefined'
                    ? existing.fleetId
                    : (data.fleetId ?? null),
                driverUserId: typeof data.driverUserId === 'undefined'
                    ? existing.driverUserId
                    : (data.driverUserId ?? null),
            });
            const updated = await this.truckRepo.findOne({ where: { id } });
            return {
                message: await this.i18n.translate('trucks.updated', { lang }),
                data: updated,
            };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('common.field_already_exists', {
                    lang,
                    args: { field: 'Caminhão' },
                }));
            }
            throw error;
        }
    }
    async remove(id, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.truckRepo.findOne({ where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        await this.truckRepo.update({ id: existing.id }, { deletedAt: new Date() });
        return {
            message: await this.i18n.translate('trucks.deleted', { lang }),
        };
    }
    async listAvailableDrivers(requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        const rows = await this.userRepo
            .createQueryBuilder('u')
            .innerJoin(user_rule_entity_1.UserRule, 'ur', 'ur.userId = u.id')
            .innerJoin(rule_entity_1.Rule, 'r', 'r.id = ur.ruleId')
            .where('u.companyId = :companyId', { companyId })
            .andWhere('u.deletedAt IS NULL')
            .andWhere('ur.revokedAt IS NULL')
            .andWhere('(ur.expiresAt IS NULL OR ur.expiresAt > NOW())')
            .andWhere('r.deletedAt IS NULL')
            .andWhere('r.name = :ruleName', { ruleName: this.DRIVER_RULE_NAME })
            .select(['u.id', 'u.name', 'u.email'])
            .orderBy('u.name', 'ASC')
            .getMany();
        return {
            message: rows.length
                ? 'Motoristas listados com sucesso.'
                : 'Nenhum motorista encontrado.',
            data: rows,
        };
    }
};
exports.TrucksService = TrucksService;
exports.TrucksService = TrucksService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_truck_entity_1.FleetTruck)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(user_rule_entity_1.UserRule)),
    __param(3, (0, typeorm_1.InjectRepository)(fleet_entity_1.Fleet)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], TrucksService);
//# sourceMappingURL=trucks.service.js.map