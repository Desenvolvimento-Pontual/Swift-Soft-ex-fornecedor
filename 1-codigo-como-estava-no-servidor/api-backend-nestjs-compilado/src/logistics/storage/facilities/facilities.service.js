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
exports.StorageFacilitiesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const node_crypto_1 = require("node:crypto");
const storage_facility_entity_1 = require("./storage-facility.entity");
const storage_tank_entity_1 = require("../tanks/storage-tank.entity");
const storage_balance_entity_1 = require("../balances/storage-balance.entity");
const storage_movement_entity_1 = require("../movements/storage-movement.entity");
const access_service_1 = require("../common/access.service");
const nestjs_i18n_1 = require("nestjs-i18n");
let StorageFacilitiesService = class StorageFacilitiesService {
    constructor(access, i18n) {
        this.access = access;
        this.i18n = i18n;
    }
    async createFacility(data, requesterId) {
        const lang = this.access.getLang();
        const companyId = await this.access.mustCompanyId(requesterId, lang);
        try {
            const row = await this.access.facilityRepo.save(this.access.facilityRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                code: data.code,
                name: data.name,
                city: data.city ?? null,
                state: data.state ?? null,
                status: data.status,
                acceptableVarianceLiters20c: String(data.acceptableVarianceLiters20c ?? 0),
            }));
            return { message: 'Base criada com sucesso', data: row };
        }
        catch (error) {
            if (error instanceof typeorm_1.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('common.field_already_exists', {
                    lang,
                    args: { field: 'Base de armazenagem' },
                }));
            }
            throw error;
        }
    }
    async listFacilities(query, requesterId) {
        const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const companyId = await this.access.requesterCompanyId(requesterId);
        const qb = this.access.facilityRepo
            .createQueryBuilder('f')
            .where('f.deletedAt IS NULL');
        if (companyId)
            qb.andWhere('f.companyId = :cid', { cid: companyId });
        const map = {
            createdAt: 'f.createdAt',
            name: 'f.name',
            code: 'f.code',
            status: 'f.status',
        };
        qb.orderBy(map[sortBy] ?? 'f.createdAt', sortOrder.toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        return {
            message: rows.length
                ? 'Bases listadas com sucesso'
                : 'Nenhuma base encontrada',
            data: rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page < Math.ceil(total / limit),
                hasPreviousPage: page > 1,
            },
        };
    }
    async findFacility(id, requesterId) {
        const companyId = await this.access.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const row = await this.access.facilityRepo.findOne({ where });
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        return { message: 'Base encontrada com sucesso', data: row };
    }
    async updateFacility(id, data, requesterId) {
        const companyId = await this.access.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.access.facilityRepo.findOne({ where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        await this.access.facilityRepo.update({ id: existing.id }, {
            code: data.code ?? existing.code,
            name: data.name ?? existing.name,
            city: typeof data.city === 'undefined' ? existing.city : data.city,
            state: typeof data.state === 'undefined' ? existing.state : data.state,
            status: data.status ?? existing.status,
            acceptableVarianceLiters20c: typeof data.acceptableVarianceLiters20c === 'undefined'
                ? existing.acceptableVarianceLiters20c
                : String(data.acceptableVarianceLiters20c),
        });
        const updated = await this.access.facilityRepo.findOne({
            where: { id: existing.id },
        });
        return { message: 'Base atualizada com sucesso', data: updated };
    }
    async removeFacility(id, requesterId) {
        const companyId = await this.access.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.access.facilityRepo.findOne({ where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        const deletedAt = new Date();
        await this.access.facilityRepo.manager.transaction(async (manager) => {
            await manager
                .getRepository(storage_facility_entity_1.StorageFacility)
                .update({ id: existing.id }, { deletedAt: deletedAt });
            await manager
                .getRepository(storage_tank_entity_1.StorageTank)
                .update({ facilityId: existing.id, deletedAt: null }, { deletedAt: deletedAt });
            await manager
                .getRepository(storage_balance_entity_1.StorageBalance)
                .update({ facilityId: existing.id, deletedAt: null }, { deletedAt: deletedAt });
            await manager
                .getRepository(storage_movement_entity_1.StorageMovement)
                .update({ facilityId: existing.id, deletedAt: null }, { deletedAt: deletedAt });
        });
        return { message: 'Base removida com sucesso' };
    }
};
exports.StorageFacilitiesService = StorageFacilitiesService;
exports.StorageFacilitiesService = StorageFacilitiesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [access_service_1.StorageAccessService,
        nestjs_i18n_1.I18nService])
], StorageFacilitiesService);
//# sourceMappingURL=facilities.service.js.map