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
exports.StorageTanksService = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const nestjs_i18n_1 = require("nestjs-i18n");
const access_service_1 = require("../common/access.service");
let StorageTanksService = class StorageTanksService {
    constructor(access, i18n) {
        this.access = access;
        this.i18n = i18n;
    }
    async createTank(data, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        await this.access.assertFacility(companyId, data.facilityId);
        if (data.defaultProductId) {
            await this.access.assertProduct(companyId, data.defaultProductId);
        }
        const row = await this.access.tankRepo.save(this.access.tankRepo.create({
            id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
            companyId,
            facilityId: data.facilityId,
            defaultProductId: data.defaultProductId ?? null,
            code: data.code,
            name: data.name,
            capacityLiters20c: String(data.capacityLiters20c),
            status: data.status,
            allowsMultiLot: data.allowsMultiLot ?? false,
            description: data.description ?? null,
        }));
        return { message: 'Tanque criado com sucesso', data: row };
    }
    async listTanks(query, requesterId) {
        const { page = 1, limit = 10, facilityId, productId, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const companyId = await this.access.requesterCompanyId(requesterId);
        const qb = this.access.tankRepo
            .createQueryBuilder('t')
            .leftJoinAndSelect('t.facility', 'facility')
            .leftJoinAndSelect('t.defaultProduct', 'product')
            .where('t.deletedAt IS NULL');
        if (companyId)
            qb.andWhere('t.companyId = :cid', { cid: companyId });
        if (facilityId)
            qb.andWhere('t.facilityId = :fid', { fid: facilityId });
        if (productId)
            qb.andWhere('t.defaultProductId = :pid', { pid: productId });
        const map = {
            createdAt: 't.createdAt',
            name: 't.name',
            code: 't.code',
            status: 't.status',
        };
        qb.orderBy(map[sortBy] ?? 't.createdAt', sortOrder.toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        return {
            message: rows.length
                ? 'Tanques listados com sucesso'
                : 'Nenhum tanque encontrado',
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
    async findTank(id, requesterId) {
        const companyId = await this.access.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const row = await this.access.tankRepo.findOne({ where });
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        return { message: 'Tanque encontrado com sucesso', data: row };
    }
    async updateTank(id, data, requesterId) {
        const companyId = await this.access.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.access.tankRepo.findOne({ where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        if (data.facilityId) {
            await this.access.assertFacility(existing.companyId, data.facilityId);
        }
        if (data.defaultProductId) {
            await this.access.assertProduct(existing.companyId, data.defaultProductId);
        }
        await this.access.tankRepo.update({ id: existing.id }, {
            facilityId: data.facilityId ?? existing.facilityId,
            defaultProductId: typeof data.defaultProductId === 'undefined'
                ? existing.defaultProductId
                : data.defaultProductId,
            code: data.code ?? existing.code,
            name: data.name ?? existing.name,
            capacityLiters20c: typeof data.capacityLiters20c === 'undefined'
                ? existing.capacityLiters20c
                : String(data.capacityLiters20c),
            status: data.status ?? existing.status,
            allowsMultiLot: typeof data.allowsMultiLot === 'undefined'
                ? existing.allowsMultiLot
                : data.allowsMultiLot,
            description: typeof data.description === 'undefined'
                ? existing.description
                : data.description,
        });
        const updated = await this.access.tankRepo.findOne({
            where: { id: existing.id },
        });
        return { message: 'Tanque atualizado com sucesso', data: updated };
    }
    async removeTank(id, requesterId) {
        const companyId = await this.access.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.access.tankRepo.findOne({ where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        await this.access.tankRepo.update({ id: existing.id }, { deletedAt: new Date() });
        return { message: 'Tanque removido com sucesso' };
    }
};
exports.StorageTanksService = StorageTanksService;
exports.StorageTanksService = StorageTanksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [access_service_1.StorageAccessService,
        nestjs_i18n_1.I18nService])
], StorageTanksService);
//# sourceMappingURL=tanks.service.js.map