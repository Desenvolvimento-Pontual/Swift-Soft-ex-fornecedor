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
exports.DriverDocumentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../../../administration/users/user.entity");
const rule_entity_1 = require("../../../../administration/rules/rule.entity");
const user_rule_entity_1 = require("../../../../administration/users/user-rule.entity");
const role_rule_entity_1 = require("../../../../administration/roles/role-rule.entity");
const storage_client_service_1 = require("../../../../_common/storage-client/storage-client.service");
const fleet_driver_document_entity_1 = require("./entities/fleet-driver-document.entity");
let DriverDocumentsService = class DriverDocumentsService {
    constructor(driverDocRepo, userRepo, userRuleRepo, storage, i18n) {
        this.driverDocRepo = driverDocRepo;
        this.userRepo = userRepo;
        this.userRuleRepo = userRuleRepo;
        this.storage = storage;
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
    async ensureDriver(driverUserId, companyId) {
        const user = await this.userRepo.findOne({
            where: { id: driverUserId, companyId, deletedAt: null },
            select: { id: true, name: true, email: true },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        const isDriverByExtraRule = await this.userRuleRepo
            .createQueryBuilder('ur')
            .innerJoin(rule_entity_1.Rule, 'r', 'r.id = ur.ruleId')
            .where('ur.userId = :uid', { uid: driverUserId })
            .andWhere('ur.revokedAt IS NULL')
            .andWhere('(ur.expiresAt IS NULL OR ur.expiresAt > NOW())')
            .andWhere('r.deletedAt IS NULL')
            .andWhere('r.name = :ruleName', { ruleName: this.DRIVER_RULE_NAME })
            .getExists();
        const isDriverByRole = await this.userRepo
            .createQueryBuilder('u')
            .innerJoin(role_rule_entity_1.RoleRule, 'rr', 'rr.roleId = u.roleId')
            .innerJoin(rule_entity_1.Rule, 'r', 'r.id = rr.ruleId AND r.deletedAt IS NULL')
            .where('u.id = :uid', { uid: driverUserId })
            .andWhere('u.deletedAt IS NULL')
            .andWhere('r.name = :ruleName', { ruleName: this.DRIVER_RULE_NAME })
            .getExists();
        const isDriver = isDriverByExtraRule || isDriverByRole;
        if (!isDriver) {
            throw new common_1.ConflictException('Usuário informado não é motorista.');
        }
    }
    async create(data, file, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        await this.ensureDriver(data.driverUserId, companyId);
        let photoFileId = null;
        let photoUrl = null;
        if (file) {
            const saved = await this.storage.upload(file, 'fleet/driver-documents', false);
            photoFileId = saved.id;
            photoUrl = saved.streamUrl;
        }
        const row = this.driverDocRepo.create({
            id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
            driverUserId: data.driverUserId,
            type: data.type,
            title: data.title,
            documentNumber: data.documentNumber ?? null,
            issueDate: data.issueDate ?? null,
            expirationDate: data.expirationDate ?? null,
            description: data.description ?? null,
            photoFileId,
            photoUrl,
        });
        const saved = await this.driverDocRepo.save(row);
        return {
            message: 'Documento de motorista criado com sucesso.',
            data: saved,
        };
    }
    async list(query, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        const { page = 1, limit = 10, driverUserId, type } = query;
        const qb = this.driverDocRepo
            .createQueryBuilder('dd')
            .innerJoin('dd.driver', 'driver')
            .where('dd.deletedAt IS NULL');
        qb.andWhere('driver.companyId = :companyId', { companyId });
        if (driverUserId)
            qb.andWhere('dd.driverUserId = :driverUserId', { driverUserId });
        if (type)
            qb.andWhere('dd.type = :type', { type });
        qb.orderBy('dd.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        return {
            message: rows.length
                ? 'Documentos de motorista listados com sucesso.'
                : 'Nenhum documento de motorista encontrado.',
            data: rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page * limit < total,
                hasPreviousPage: page > 1,
            },
        };
    }
    async update(id, data, file, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        const existing = await this.driverDocRepo
            .createQueryBuilder('dd')
            .innerJoinAndSelect('dd.driver', 'driver')
            .where('dd.id = :id', { id })
            .andWhere('dd.deletedAt IS NULL')
            .getOne();
        if (!existing || existing.driver?.companyId !== companyId) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        const nextDriverUserId = data.driverUserId ?? existing.driverUserId;
        await this.ensureDriver(nextDriverUserId, companyId);
        let nextPhotoFileId = existing.photoFileId;
        let nextPhotoUrl = existing.photoUrl;
        if (file) {
            const saved = await this.storage.upload(file, 'fleet/driver-documents', false);
            nextPhotoFileId = saved.id;
            nextPhotoUrl = saved.streamUrl;
            if (existing.photoFileId) {
                try {
                    await this.storage.delete(existing.photoFileId);
                }
                catch { }
            }
        }
        await this.driverDocRepo.update({ id: existing.id }, {
            driverUserId: nextDriverUserId,
            type: data.type ?? existing.type,
            title: data.title ?? existing.title,
            documentNumber: typeof data.documentNumber === 'undefined'
                ? existing.documentNumber
                : data.documentNumber,
            issueDate: typeof data.issueDate === 'undefined'
                ? existing.issueDate
                : data.issueDate,
            expirationDate: typeof data.expirationDate === 'undefined'
                ? existing.expirationDate
                : data.expirationDate,
            description: typeof data.description === 'undefined'
                ? existing.description
                : data.description,
            photoFileId: nextPhotoFileId,
            photoUrl: nextPhotoUrl,
        });
        const updated = await this.driverDocRepo.findOne({ where: { id } });
        return {
            message: 'Documento de motorista atualizado com sucesso.',
            data: updated,
        };
    }
    async remove(id, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        const existing = await this.driverDocRepo
            .createQueryBuilder('dd')
            .innerJoin('dd.driver', 'driver')
            .where('dd.id = :id', { id })
            .andWhere('dd.deletedAt IS NULL')
            .andWhere('driver.companyId = :companyId', { companyId })
            .getOne();
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        await this.driverDocRepo.update({ id }, { deletedAt: new Date() });
        return { message: 'Documento de motorista removido com sucesso.' };
    }
    async preview(id, requesterId, req, res, download) {
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', {
                lang: this.getLang(),
            }));
        }
        const row = await this.driverDocRepo
            .createQueryBuilder('dd')
            .innerJoin('dd.driver', 'driver')
            .where('dd.id = :id', { id })
            .andWhere('dd.deletedAt IS NULL')
            .andWhere('driver.companyId = :companyId', { companyId })
            .getOne();
        if (!row?.photoFileId) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        const etag = `"${row.photoFileId}"`;
        res.setHeader('ETag', etag);
        res.setHeader('Vary', 'Authorization');
        if (req.headers['if-none-match'] === etag) {
            res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
            return res.status(304).end();
        }
        res.setHeader('Cache-Control', 'private, no-cache');
        return this.storage.pipeStreamToResponse(row.photoFileId, res, download);
    }
};
exports.DriverDocumentsService = DriverDocumentsService;
exports.DriverDocumentsService = DriverDocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_driver_document_entity_1.FleetDriverDocument)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(user_rule_entity_1.UserRule)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        storage_client_service_1.StorageClientService,
        nestjs_i18n_1.I18nService])
], DriverDocumentsService);
//# sourceMappingURL=driver-documents.service.js.map