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
exports.TruckDocumentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../../../administration/users/user.entity");
const storage_client_service_1 = require("../../../../_common/storage-client/storage-client.service");
const fleet_truck_entity_1 = require("../entities/fleet_truck.entity");
const fleet_truck_documents_entity_1 = require("./entities/fleet-truck-documents.entity");
let TruckDocumentsService = class TruckDocumentsService {
    constructor(truckDocumentRepo, truckRepo, userRepo, storage, i18n) {
        this.truckDocumentRepo = truckDocumentRepo;
        this.truckRepo = truckRepo;
        this.userRepo = userRepo;
        this.storage = storage;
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
        return ['pending_review', 'invalid'].includes(status);
    }
    toDateOnly(date) {
        return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    }
    resolveStatusByExpiration(status, expirationDate) {
        if (!expirationDate)
            return status;
        const today = this.toDateOnly(new Date());
        const expiration = this.toDateOnly(new Date(expirationDate));
        if (expiration < today)
            return fleet_truck_documents_entity_1.TruckDocumentStatus.EXPIRED;
        return status;
    }
    async validateBusinessRules(data) {
        if (this.statusRequiresReason(data.status) && !data.statusReason?.trim()) {
            throw new common_1.BadRequestException(await this.i18n.translate('truck-documents.status_reason_required', {
                lang: this.getLang(),
            }));
        }
    }
    async create(data, file, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        await this.assertTruckInCompany(data.truckId, companyId);
        const finalStatus = this.resolveStatusByExpiration(data.status, data.expirationDate);
        await this.validateBusinessRules({
            status: finalStatus,
            statusReason: data.statusReason,
        });
        let fileUrl = data.fileUrl ?? null;
        if (file) {
            const saved = await this.storage.upload(file, 'fleet/truck-documents', false);
            fileUrl = saved.streamUrl;
        }
        const row = this.truckDocumentRepo.create({
            id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
            truckId: data.truckId,
            documentNumber: data.documentNumber ?? null,
            issueDate: data.issueDate ?? new Date().toISOString().slice(0, 10),
            expirationDate: data.expirationDate ?? null,
            fileUrl,
            status: finalStatus,
            statusReason: data.statusReason ?? null,
            description: data.description ?? null,
        });
        const saved = await this.truckDocumentRepo.save(row);
        return {
            message: await this.i18n.translate('truck-documents.created', { lang }),
            data: saved,
        };
    }
    async list(query, requesterId) {
        const lang = this.getLang();
        const { page = 1, limit = 10, truckId, status, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.truckDocumentRepo
            .createQueryBuilder('td')
            .leftJoinAndSelect('td.truck', 'truck')
            .where('td.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('truck.companyId = :cid', { cid: companyId });
        }
        if (truckId) {
            qb.andWhere('td.truckId = :truckId', { truckId });
        }
        if (status) {
            qb.andWhere('td.status = :status', { status });
        }
        const orderMap = {
            createdAt: 'td.createdAt',
            status: 'td.status',
            expirationDate: 'td.expirationDate',
        };
        qb.orderBy(orderMap[sortBy] ?? 'td.createdAt', (sortOrder || 'desc').toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            message: rows.length > 0
                ? await this.i18n.translate('truck-documents.listed', { lang })
                : await this.i18n.translate('truck-documents.empty', { lang }),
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
        const qb = this.truckDocumentRepo
            .createQueryBuilder('td')
            .leftJoinAndSelect('td.truck', 'truck')
            .where('td.id = :id', { id })
            .andWhere('td.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('truck.companyId = :cid', { cid: companyId });
        }
        const row = await qb.getOne();
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        return {
            message: await this.i18n.translate('truck-documents.found', { lang }),
            data: row,
        };
    }
    async update(id, data, file, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.truckDocumentRepo
            .createQueryBuilder('td')
            .leftJoinAndSelect('td.truck', 'truck')
            .where('td.id = :id', { id })
            .andWhere('td.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('truck.companyId = :cid', { cid: companyId });
        }
        const existing = await qb.getOne();
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        if (data.truckId && data.truckId !== existing.truckId && companyId) {
            await this.assertTruckInCompany(data.truckId, companyId);
        }
        const nextStatus = this.resolveStatusByExpiration(data.status ?? existing.status, typeof data.expirationDate === 'undefined'
            ? existing.expirationDate
            : data.expirationDate);
        const nextStatusReason = typeof data.statusReason === 'undefined'
            ? existing.statusReason
            : data.statusReason;
        await this.validateBusinessRules({
            status: nextStatus,
            statusReason: nextStatusReason,
        });
        let nextFileUrl = typeof data.fileUrl === 'undefined' ? existing.fileUrl : data.fileUrl;
        if (file) {
            const saved = await this.storage.upload(file, 'fleet/truck-documents', false);
            nextFileUrl = saved.streamUrl;
        }
        await this.truckDocumentRepo.update({ id: existing.id }, {
            truckId: typeof data.truckId === 'undefined' ? existing.truckId : data.truckId,
            documentNumber: typeof data.documentNumber === 'undefined'
                ? existing.documentNumber
                : data.documentNumber,
            issueDate: typeof data.issueDate === 'undefined'
                ? existing.issueDate
                : data.issueDate,
            expirationDate: typeof data.expirationDate === 'undefined'
                ? existing.expirationDate
                : data.expirationDate,
            fileUrl: nextFileUrl,
            status: nextStatus,
            statusReason: nextStatusReason ?? null,
            description: typeof data.description === 'undefined'
                ? existing.description
                : data.description,
        });
        const updated = await this.truckDocumentRepo.findOne({ where: { id } });
        return {
            message: await this.i18n.translate('truck-documents.updated', { lang }),
            data: updated,
        };
    }
    async remove(id, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.truckDocumentRepo
            .createQueryBuilder('td')
            .leftJoin('td.truck', 'truck')
            .where('td.id = :id', { id })
            .andWhere('td.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('truck.companyId = :cid', { cid: companyId });
        }
        const existing = await qb.getOne();
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        await this.truckDocumentRepo.update({ id: existing.id }, { deletedAt: new Date() });
        return {
            message: await this.i18n.translate('truck-documents.deleted', { lang }),
        };
    }
    async preview(id, requesterId, req, res, download) {
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.truckDocumentRepo
            .createQueryBuilder('td')
            .leftJoin('td.truck', 'truck')
            .where('td.id = :id', { id })
            .andWhere('td.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('truck.companyId = :cid', { cid: companyId });
        }
        const row = await qb.getOne();
        if (!row?.fileUrl) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        const match = row.fileUrl.match(/\/files\/([^/]+)\/stream/);
        const fileId = match?.[1];
        if (!fileId) {
            throw new common_1.BadRequestException('URL do arquivo inválida para preview.');
        }
        const etag = `"${fileId}"`;
        res.setHeader('ETag', etag);
        res.setHeader('Vary', 'Authorization');
        if (req.headers['if-none-match'] === etag) {
            res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
            return res.status(304).end();
        }
        res.setHeader('Cache-Control', 'private, no-cache');
        return this.storage.pipeStreamToResponse(fileId, res, download);
    }
};
exports.TruckDocumentsService = TruckDocumentsService;
exports.TruckDocumentsService = TruckDocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_truck_documents_entity_1.FleetTruckDocuments)),
    __param(1, (0, typeorm_1.InjectRepository)(fleet_truck_entity_1.FleetTruck)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        storage_client_service_1.StorageClientService,
        nestjs_i18n_1.I18nService])
], TruckDocumentsService);
//# sourceMappingURL=truck-documents.service.js.map