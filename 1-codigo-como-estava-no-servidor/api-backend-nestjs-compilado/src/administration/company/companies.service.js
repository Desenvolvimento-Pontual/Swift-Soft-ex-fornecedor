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
exports.CompaniesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const company_entity_1 = require("./company.entity");
const user_entity_1 = require("../users/user.entity");
let CompaniesService = class CompaniesService {
    constructor(companyRepo, userRepo, i18n) {
        this.companyRepo = companyRepo;
        this.userRepo = userRepo;
        this.i18n = i18n;
        this.SELECT = {
            id: true,
            name: true,
            tradeName: true,
            website: true,
            phone: true,
            cnpj: true,
            signatureUserId: true,
            createdAt: true,
            updatedAt: true,
        };
    }
    get lang() {
        return nestjs_i18n_1.I18nContext.current()?.lang;
    }
    async resolveCompanyIdFor(userId) {
        const me = await this.userRepo.findOne({
            where: { id: userId, deletedAt: null },
            select: { companyId: true },
        });
        if (me?.companyId)
            return me.companyId;
        const first = await this.companyRepo.findOne({
            where: { deletedAt: null },
            select: { id: true },
            order: { createdAt: 'asc' },
        });
        if (!first) {
            throw new common_1.NotFoundException(await this.i18n.translate('companies.not_found', { lang: this.lang }));
        }
        return first.id;
    }
    async getMyCompany(userId) {
        const companyId = await this.resolveCompanyIdFor(userId);
        const row = await this.companyRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.signatureUser', 'su')
            .leftJoinAndSelect('su.role', 'r')
            .leftJoinAndSelect('r.departments', 'dr')
            .leftJoinAndSelect('dr.department', 'd')
            .where('c.id = :id', { id: companyId })
            .andWhere('c.deletedAt IS NULL')
            .select([
            'c.id',
            'c.name',
            'c.tradeName',
            'c.cnpj',
            'c.email',
            'c.phone',
            'c.website',
            'c.signatureUserId',
            'c.createdAt',
            'c.updatedAt',
            'su.id',
            'su.name',
            'su.email',
            'su.avatarFileId',
            'r.id',
            'r.name',
            'r.description',
            'd.id',
            'd.name',
        ])
            .getOne();
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('companies.not_found', { lang: this.lang }));
        }
        const message = await this.i18n.translate('companies.found', {
            lang: this.lang,
        });
        return { message, data: row };
    }
    async updateMyCompany(userId, data) {
        const companyId = await this.resolveCompanyIdFor(userId);
        const updateData = {};
        if (typeof data.name !== 'undefined')
            updateData.name = data.name;
        if (typeof data.tradeName !== 'undefined')
            updateData.tradeName = data.tradeName;
        if (typeof data.website !== 'undefined')
            updateData.website = data.website;
        if (typeof data.phone !== 'undefined')
            updateData.phone = data.phone;
        if (typeof data.cnpj !== 'undefined')
            updateData.cnpj = data.cnpj;
        if (typeof data.signatureUserId !== 'undefined') {
            const uid = data.signatureUserId;
            if (uid === null) {
                updateData.signatureUserId = null;
            }
            else {
                const u = await this.userRepo.findOne({
                    where: { id: uid, deletedAt: null },
                    select: { id: true, companyId: true },
                });
                if (!u) {
                    throw new common_1.NotFoundException(await this.i18n.translate('users.not_found', { lang: this.lang }));
                }
                if (u.companyId !== companyId) {
                    throw new common_1.ConflictException('Usuário responsável não pertence à empresa');
                }
                updateData.signatureUserId = uid;
            }
        }
        await this.companyRepo.update({ id: companyId }, updateData);
        const row = await this.companyRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.signatureUser', 'su')
            .leftJoinAndSelect('su.role', 'r')
            .leftJoinAndSelect('r.departments', 'dr')
            .leftJoinAndSelect('dr.department', 'd')
            .where('c.id = :id', { id: companyId })
            .select([
            'c.id',
            'c.name',
            'c.tradeName',
            'c.cnpj',
            'c.email',
            'c.phone',
            'c.website',
            'c.signatureUserId',
            'c.createdAt',
            'c.updatedAt',
            'su.id',
            'su.name',
            'su.email',
            'su.avatarFileId',
            'r.id',
            'r.name',
            'r.description',
            'd.id',
            'd.name',
        ])
            .getOne();
        const message = await this.i18n.translate('companies.updated', {
            lang: this.lang,
        });
        return { message, data: row };
    }
};
exports.CompaniesService = CompaniesService;
exports.CompaniesService = CompaniesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], CompaniesService);
//# sourceMappingURL=companies.service.js.map