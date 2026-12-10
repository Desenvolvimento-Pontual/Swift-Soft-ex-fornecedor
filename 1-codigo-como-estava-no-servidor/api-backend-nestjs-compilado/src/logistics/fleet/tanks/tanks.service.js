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
exports.TanksService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const fleet_tank_entity_1 = require("./entities/fleet-tank.entity");
const fleet_truck_entity_1 = require("../trucks/entities/fleet_truck.entity");
const fleet_compartment_entity_1 = require("../compartments/entities/fleet_compartment.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
let TanksService = class TanksService {
    constructor(tankRepo, truckRepo, userRepo, i18n) {
        this.tankRepo = tankRepo;
        this.truckRepo = truckRepo;
        this.userRepo = userRepo;
        this.i18n = i18n;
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
    async assertTruckInCompany(truckId, companyId) {
        const truck = await this.truckRepo.findOne({
            where: { id: truckId, companyId, deletedAt: null },
        });
        if (!truck) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.getLang(),
            }));
        }
        return truck;
    }
    async create(data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        if (data.truckId) {
            await this.assertTruckInCompany(data.truckId, companyId);
        }
        try {
            const tank = this.tankRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                truckId: data.truckId ?? null,
                name: data.name,
                identifier: data.identifier,
                capacityLiters: String(data.capacityLiters),
                description: data.description ?? null,
                status: data.status ?? null,
                statusReason: data.statusReason ?? null,
            });
            const row = await this.tankRepo.save(tank);
            return {
                message: await this.i18n.translate('tanks.created', { lang }),
                data: row,
            };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('common.field_already_exists', {
                    lang,
                    args: { field: 'Tanque' },
                }));
            }
            throw error;
        }
    }
    async list(query, requesterId) {
        const lang = this.getLang();
        const { page = 1, limit = 10, truckId, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.tankRepo
            .createQueryBuilder('lt')
            .leftJoinAndSelect('lt.truck', 'truck')
            .where('lt.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('lt.companyId = :cid', { cid: companyId });
        }
        if (truckId) {
            qb.andWhere('lt.truckId = :tid', { tid: truckId });
        }
        const orderMap = {
            createdAt: 'lt.createdAt',
            name: 'lt.name',
            identifier: 'lt.identifier',
            status: 'lt.status',
        };
        qb.orderBy(orderMap[sortBy] ?? 'lt.createdAt', (sortOrder || 'desc').toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            message: rows.length > 0
                ? await this.i18n.translate('tanks.listed', { lang })
                : await this.i18n.translate('tanks.empty', { lang }),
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
        const qb = this.tankRepo
            .createQueryBuilder('lt')
            .leftJoinAndSelect('lt.truck', 'truck')
            .leftJoinAndSelect('lt.compartments', 'compartments')
            .where('lt.id = :id', { id })
            .andWhere('lt.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('lt.companyId = :cid', { cid: companyId });
        }
        const row = await qb.getOne();
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang,
            }));
        }
        return {
            message: await this.i18n.translate('tanks.found', { lang }),
            data: row,
        };
    }
    async update(id, data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.tankRepo.findOne({ where: where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang,
            }));
        }
        if (typeof data.truckId !== 'undefined') {
            if (data.truckId !== null) {
                await this.assertTruckInCompany(data.truckId, existing.companyId);
            }
        }
        try {
            await this.tankRepo.update({ id: existing.id }, {
                truckId: typeof data.truckId === 'undefined'
                    ? existing.truckId
                    : data.truckId,
                name: typeof data.name === 'undefined' ? existing.name : data.name,
                identifier: typeof data.identifier === 'undefined'
                    ? existing.identifier
                    : data.identifier,
                capacityLiters: typeof data.capacityLiters === 'undefined'
                    ? existing.capacityLiters
                    : String(data.capacityLiters),
                description: typeof data.description === 'undefined'
                    ? existing.description
                    : data.description,
                status: typeof data.status === 'undefined'
                    ? existing.status
                    : (data.status ?? null),
                statusReason: typeof data.statusReason === 'undefined'
                    ? existing.statusReason
                    : (data.statusReason ?? null),
            });
            const updated = await this.tankRepo.findOne({ where: { id } });
            return {
                message: await this.i18n.translate('tanks.updated', { lang }),
                data: updated,
            };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('common.field_already_exists', {
                    lang,
                    args: { field: 'Tanque' },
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
        const existing = await this.tankRepo.findOne({ where: where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang,
            }));
        }
        const deletedAt = new Date();
        await this.tankRepo.manager.transaction(async (manager) => {
            await manager
                .getRepository(fleet_tank_entity_1.FleetTank)
                .update({ id: existing.id }, { deletedAt: deletedAt });
            await manager.getRepository(fleet_compartment_entity_1.FleetCompartment).update({
                tankId: existing.id,
                companyId: existing.companyId,
                deletedAt: null,
            }, { deletedAt: deletedAt });
        });
        return {
            message: await this.i18n.translate('tanks.deleted', { lang }),
        };
    }
};
exports.TanksService = TanksService;
exports.TanksService = TanksService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_tank_entity_1.FleetTank)),
    __param(1, (0, typeorm_1.InjectRepository)(fleet_truck_entity_1.FleetTruck)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], TanksService);
//# sourceMappingURL=tanks.service.js.map