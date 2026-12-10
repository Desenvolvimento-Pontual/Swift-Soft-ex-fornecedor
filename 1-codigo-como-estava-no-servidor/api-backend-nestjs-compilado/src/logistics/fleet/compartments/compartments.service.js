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
exports.CompartmentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const fleet_compartment_entity_1 = require("./entities/fleet_compartment.entity");
const fleet_tank_entity_1 = require("../tanks/entities/fleet-tank.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
let CompartmentsService = class CompartmentsService {
    constructor(compartmentRepo, tankRepo, userRepo, i18n) {
        this.compartmentRepo = compartmentRepo;
        this.tankRepo = tankRepo;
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
    async assertTankInCompany(tankId, companyId) {
        const tank = await this.tankRepo.findOne({
            where: { id: tankId, companyId, deletedAt: null },
        });
        if (!tank) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.getLang(),
            }));
        }
        return tank;
    }
    async create(data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        await this.assertTankInCompany(data.tankId, companyId);
        try {
            const row = this.compartmentRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                tankId: data.tankId,
                sequence: data.sequence,
                name: data.name,
                capacityLiters: String(data.capacityLiters),
                description: data.description ?? null,
            });
            const saved = await this.compartmentRepo.save(row);
            return {
                message: await this.i18n.translate('compartments.created', { lang }),
                data: saved,
            };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('common.field_already_exists', {
                    lang,
                    args: { field: 'Compartimento' },
                }));
            }
            throw error;
        }
    }
    async list(query, requesterId) {
        const lang = this.getLang();
        const { page = 1, limit = 10, tankId, sortBy = 'sequence', sortOrder = 'asc', } = query;
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.compartmentRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.tank', 'tank')
            .where('c.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('c.companyId = :cid', { cid: companyId });
        }
        if (tankId) {
            qb.andWhere('c.tankId = :tid', { tid: tankId });
        }
        const orderMap = {
            createdAt: 'c.createdAt',
            name: 'c.name',
            sequence: 'c.sequence',
        };
        qb.orderBy(orderMap[sortBy] ?? 'c.sequence', (sortOrder || 'asc').toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            message: rows.length > 0
                ? await this.i18n.translate('compartments.listed', { lang })
                : await this.i18n.translate('compartments.empty', { lang }),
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
        const qb = this.compartmentRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.tank', 'tank')
            .where('c.id = :id', { id })
            .andWhere('c.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('c.companyId = :cid', { cid: companyId });
        }
        const row = await qb.getOne();
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        return {
            message: await this.i18n.translate('compartments.found', { lang }),
            data: row,
        };
    }
    async update(id, data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.compartmentRepo.findOne({
            where: where,
        });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        try {
            await this.compartmentRepo.update({ id: existing.id }, {
                sequence: typeof data.sequence === 'undefined'
                    ? existing.sequence
                    : data.sequence,
                name: typeof data.name === 'undefined' ? existing.name : data.name,
                capacityLiters: typeof data.capacityLiters === 'undefined'
                    ? existing.capacityLiters
                    : String(data.capacityLiters),
                description: typeof data.description === 'undefined'
                    ? existing.description
                    : data.description,
            });
            const updated = await this.compartmentRepo.findOne({ where: { id } });
            return {
                message: await this.i18n.translate('compartments.updated', { lang }),
                data: updated,
            };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('common.field_already_exists', {
                    lang,
                    args: { field: 'Compartimento' },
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
        const existing = await this.compartmentRepo.findOne({
            where: where,
        });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        await this.compartmentRepo.update({ id: existing.id }, { deletedAt: new Date() });
        return {
            message: await this.i18n.translate('compartments.deleted', { lang }),
        };
    }
};
exports.CompartmentsService = CompartmentsService;
exports.CompartmentsService = CompartmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_compartment_entity_1.FleetCompartment)),
    __param(1, (0, typeorm_1.InjectRepository)(fleet_tank_entity_1.FleetTank)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], CompartmentsService);
//# sourceMappingURL=compartments.service.js.map