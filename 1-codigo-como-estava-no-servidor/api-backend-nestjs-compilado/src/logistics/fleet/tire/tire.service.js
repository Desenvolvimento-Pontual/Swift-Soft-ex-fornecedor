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
exports.TireService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const fleet_tire_entity_1 = require("./entities/fleet-tire.entity");
const fleet_truck_entity_1 = require("../trucks/entities/fleet_truck.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
let TireService = class TireService {
    constructor(tireRepo, truckRepo, userRepo, i18n) {
        this.tireRepo = tireRepo;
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
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        return truck;
    }
    statusRequiresReason(status) {
        return ['maintenance', 'inactive', 'damaged', 'discarded'].includes(status);
    }
    async validateBusinessRules(data) {
        const lang = this.getLang();
        if (!data.assemblyType || !data.status)
            return;
        if (data.assemblyType === fleet_tire_entity_1.FleetTireAssemblyType.SINGLE &&
            data.dualPosition) {
            throw new common_1.BadRequestException(await this.i18n.translate('fleet-tires.single_dual_position_invalid', {
                lang,
            }));
        }
        if (data.assemblyType === fleet_tire_entity_1.FleetTireAssemblyType.DUAL &&
            !data.dualPosition) {
            throw new common_1.BadRequestException(await this.i18n.translate('fleet-tires.dual_dual_position_required', {
                lang,
            }));
        }
        if (this.statusRequiresReason(data.status) && !data.statusReason) {
            throw new common_1.BadRequestException(await this.i18n.translate('fleet-tires.status_reason_required', {
                lang,
            }));
        }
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
        await this.validateBusinessRules(data);
        try {
            const row = this.tireRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                truckId: data.truckId ?? null,
                axleNumber: data.axleNumber,
                side: data.side,
                assemblyType: data.assemblyType,
                dualPosition: data.dualPosition ?? null,
                brand: data.brand ?? null,
                model: data.model ?? null,
                size: data.size ?? null,
                serialNumber: data.serialNumber ?? null,
                code: data.code ?? null,
                status: data.status,
                statusReason: data.statusReason ?? null,
                description: data.description ?? null,
            });
            const saved = await this.tireRepo.save(row);
            return {
                message: await this.i18n.translate('fleet-tires.created', { lang }),
                data: saved,
            };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('fleet-tires.position_already_exists', {
                    lang,
                }));
            }
            throw error;
        }
    }
    async list(query, requesterId) {
        const lang = this.getLang();
        const { page = 1, limit = 10, truckId, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.tireRepo
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.truck', 'truck')
            .where('t.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('t.companyId = :cid', { cid: companyId });
        }
        if (truckId) {
            qb.andWhere('t.truckId = :tid', { tid: truckId });
        }
        const orderMap = {
            createdAt: 't.createdAt',
            axleNumber: 't.axleNumber',
            status: 't.status',
            side: 't.side',
            assemblyType: 't.assemblyType',
        };
        qb.orderBy(orderMap[sortBy] ?? 't.createdAt', (sortOrder || 'desc').toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            message: rows.length > 0
                ? await this.i18n.translate('fleet-tires.listed', { lang })
                : await this.i18n.translate('fleet-tires.empty', { lang }),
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
        const qb = this.tireRepo
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.truck', 'truck')
            .where('t.id = :id', { id })
            .andWhere('t.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('t.companyId = :cid', { cid: companyId });
        }
        const row = await qb.getOne();
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        return {
            message: await this.i18n.translate('fleet-tires.found', { lang }),
            data: row,
        };
    }
    async update(id, data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.tireRepo.findOne({ where: where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const nextData = {
            truckId: typeof data.truckId === 'undefined' ? existing.truckId : data.truckId,
            assemblyType: data.assemblyType ?? existing.assemblyType,
            dualPosition: typeof data.dualPosition === 'undefined'
                ? existing.dualPosition
                : data.dualPosition,
            status: data.status ?? existing.status,
            statusReason: typeof data.statusReason === 'undefined'
                ? existing.statusReason
                : data.statusReason,
        };
        if (typeof nextData.truckId !== 'undefined' && nextData.truckId !== null) {
            await this.assertTruckInCompany(nextData.truckId, existing.companyId);
        }
        await this.validateBusinessRules(nextData);
        try {
            await this.tireRepo.update({ id: existing.id }, {
                truckId: typeof data.truckId === 'undefined'
                    ? existing.truckId
                    : data.truckId,
                axleNumber: typeof data.axleNumber === 'undefined'
                    ? existing.axleNumber
                    : data.axleNumber,
                side: typeof data.side === 'undefined' ? existing.side : data.side,
                assemblyType: nextData.assemblyType,
                dualPosition: nextData.dualPosition ?? null,
                brand: typeof data.brand === 'undefined' ? existing.brand : data.brand,
                model: typeof data.model === 'undefined' ? existing.model : data.model,
                size: typeof data.size === 'undefined' ? existing.size : data.size,
                serialNumber: typeof data.serialNumber === 'undefined'
                    ? existing.serialNumber
                    : data.serialNumber,
                code: typeof data.code === 'undefined' ? existing.code : data.code,
                status: nextData.status,
                statusReason: nextData.statusReason ?? null,
                description: typeof data.description === 'undefined'
                    ? existing.description
                    : data.description,
            });
            const updated = await this.tireRepo.findOne({ where: { id } });
            return {
                message: await this.i18n.translate('fleet-tires.updated', { lang }),
                data: updated,
            };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('fleet-tires.position_already_exists', {
                    lang,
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
        const existing = await this.tireRepo.findOne({ where: where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        await this.tireRepo.update({ id: existing.id }, { deletedAt: new Date() });
        return {
            message: await this.i18n.translate('fleet-tires.deleted', { lang }),
        };
    }
};
exports.TireService = TireService;
exports.TireService = TireService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_tire_entity_1.FleetTire)),
    __param(1, (0, typeorm_1.InjectRepository)(fleet_truck_entity_1.FleetTruck)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], TireService);
//# sourceMappingURL=tire.service.js.map