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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const product_entity_1 = require("./product.entity");
const product_audit_entity_1 = require("./entities/product-audit.entity");
const user_entity_1 = require("../users/user.entity");
const company_entity_1 = require("../company/company.entity");
function productToAuditSnapshot(p) {
    return {
        id: p.id,
        companyId: p.companyId,
        name: p.name,
        code: p.code,
        kind: p.kind,
        category: p.category,
        costPrice: p.costPrice,
        salePrice: p.salePrice,
        isActive: p.isActive,
        defaultUnit: p.defaultUnit,
        pricingBasis: p.pricingBasis,
        deletedAt: p.deletedAt ?? null,
    };
}
let ProductsService = class ProductsService {
    constructor(productRepo, productAuditRepo, userRepo, companyRepo, i18n) {
        this.productRepo = productRepo;
        this.productAuditRepo = productAuditRepo;
        this.userRepo = userRepo;
        this.companyRepo = companyRepo;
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
    async recordProductAudit(requesterId, productId, action, productName, before, after) {
        const user = await this.userRepo.findOne({
            where: { id: requesterId, deletedAt: null },
            select: { id: true, name: true },
        });
        const userName = user?.name ?? 'Sistema';
        let description;
        if (action === 'create') {
            description = `O usuário criou o produto '${productName}'.`;
        }
        else if (action === 'update') {
            description = `O usuário alterou o produto '${productName}'.`;
        }
        else {
            description = `O usuário excluiu o produto '${productName}'.`;
        }
        const audit = this.productAuditRepo.create({
            id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
            productId,
            description,
            object: {
                user: { id: requesterId, name: userName },
                before,
                after,
                action,
            },
        });
        await this.productAuditRepo.insert(audit);
    }
    resolveAllowedUnits(kind, category) {
        if (kind === 'SERVICE') {
            return [product_entity_1.MeasurementUnit.UNIDADE];
        }
        if (category === product_entity_1.ProductCategory.GASOLINA) {
            return [product_entity_1.MeasurementUnit.LITRO];
        }
        if (category === product_entity_1.ProductCategory.DIESEL_S10 ||
            category === product_entity_1.ProductCategory.DIESEL_S50 ||
            category === product_entity_1.ProductCategory.ARLA) {
            return [
                product_entity_1.MeasurementUnit.LITRO,
                product_entity_1.MeasurementUnit.UNIDADE,
                product_entity_1.MeasurementUnit.GALAO,
            ];
        }
        return [product_entity_1.MeasurementUnit.LITRO, product_entity_1.MeasurementUnit.UNIDADE];
    }
    withMargin(product) {
        const cost = Number(product.costPrice);
        const sale = Number(product.salePrice);
        const basis = product.pricingBasis;
        let litersPerDefaultUnit = null;
        if (basis === product_entity_1.PricingBasis.PER_LITER) {
            if (product.defaultUnit === product_entity_1.MeasurementUnit.LITRO) {
                litersPerDefaultUnit = 1;
            }
            else if (product.defaultUnit === product_entity_1.MeasurementUnit.UNIDADE) {
                litersPerDefaultUnit = product.unitVolumeLiters
                    ? Number(product.unitVolumeLiters)
                    : null;
            }
            else if (product.defaultUnit === product_entity_1.MeasurementUnit.GALAO) {
                litersPerDefaultUnit = product.gallonVolumeLiters
                    ? Number(product.gallonVolumeLiters)
                    : null;
            }
            if (!litersPerDefaultUnit || litersPerDefaultUnit <= 0) {
                litersPerDefaultUnit = null;
            }
        }
        let marginValue = null;
        let marginPercent = null;
        if (basis === product_entity_1.PricingBasis.PER_LITER) {
            if (litersPerDefaultUnit) {
                const costPerLiter = cost / litersPerDefaultUnit;
                const salePerLiter = sale / litersPerDefaultUnit;
                marginValue = Number((salePerLiter - costPerLiter).toFixed(6));
                marginPercent =
                    costPerLiter > 0
                        ? Number(((marginValue / costPerLiter) * 100).toFixed(4))
                        : null;
            }
        }
        else {
            marginValue = Number((sale - cost).toFixed(6));
            marginPercent =
                cost > 0 ? Number(((marginValue / cost) * 100).toFixed(4)) : null;
        }
        return {
            ...product,
            marginValue,
            marginPercent,
            litersPerDefaultUnit,
        };
    }
    async create(data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('products.company_required', { lang }));
        }
        try {
            const category = (data.category ??
                product_entity_1.ProductCategory.GENERIC);
            const allowedUnits = this.resolveAllowedUnits(String(data.kind), category);
            const entity = this.productRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                code: data.code ?? null,
                name: data.name,
                kind: data.kind,
                category,
                defaultUnit: data.defaultUnit,
                pricingBasis: data.pricingBasis,
                unitVolumeLiters: typeof data.unitVolumeLiters === 'number'
                    ? data.unitVolumeLiters.toString()
                    : null,
                gallonVolumeLiters: typeof data.gallonVolumeLiters === 'number'
                    ? data.gallonVolumeLiters.toString()
                    : null,
                costPrice: data.costPrice.toString(),
                salePrice: data.salePrice.toString(),
                isActive: data.isActive ?? true,
                allowedUnits,
            });
            const saved = await this.productRepo.save(entity);
            await this.recordProductAudit(requesterId, saved.id, 'create', saved.name, null, productToAuditSnapshot(saved));
            const message = await this.i18n.translate('products.created', { lang });
            return { message, data: this.withMargin(saved) };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('products.code_already_exists', {
                    lang,
                }));
            }
            throw error;
        }
    }
    async list(query, requesterId) {
        const lang = this.getLang();
        const { page = 1, limit = 10, search, category, kind, isActive } = query;
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.productRepo
            .createQueryBuilder('p')
            .leftJoinAndSelect('p.company', 'c')
            .where('p.deletedAt IS NULL');
        if (companyId) {
            qb.andWhere('p.companyId = :cid', { cid: companyId });
        }
        if (typeof isActive === 'boolean') {
            qb.andWhere('p.isActive = :ia', { ia: isActive });
        }
        if (category) {
            qb.andWhere('p.category = :cat', { cat: category });
        }
        if (kind) {
            qb.andWhere('p.kind = :kind', { kind });
        }
        if (search) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('p.name ILIKE :s', { s: `%${search}%` }).orWhere('p.code ILIKE :s', { s: `%${search}%` });
            }));
        }
        qb.orderBy('p.createdAt', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        const pagination = {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        };
        const message = rows.length > 0
            ? await this.i18n.translate('products.listed', { lang })
            : await this.i18n.translate('products.empty', { lang });
        return { message, data: rows.map((p) => this.withMargin(p)), pagination };
    }
    async findOne(id, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const row = await this.productRepo.findOne({ where });
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('products.not_found', { lang }));
        }
        const message = await this.i18n.translate('products.found', { lang });
        return { message, data: this.withMargin(row) };
    }
    async update(id, data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.productRepo.findOne({ where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('products.not_found', { lang }));
        }
        try {
            const nextCategory = data.category ??
                existing.category ??
                product_entity_1.ProductCategory.GENERIC;
            const nextKind = data.kind ?? existing.kind;
            const allowedUnits = this.resolveAllowedUnits(String(nextKind), nextCategory);
            const nextDefaultUnit = data.defaultUnit ?? existing.defaultUnit;
            const nextPricingBasis = data.pricingBasis ?? existing.pricingBasis;
            const nextUnitVolumeLiters = typeof data.unitVolumeLiters === 'number'
                ? data.unitVolumeLiters
                : existing.unitVolumeLiters
                    ? Number(existing.unitVolumeLiters)
                    : null;
            const nextGallonVolumeLiters = typeof data.gallonVolumeLiters === 'number'
                ? data.gallonVolumeLiters
                : existing.gallonVolumeLiters
                    ? Number(existing.gallonVolumeLiters)
                    : null;
            if (nextPricingBasis === product_entity_1.PricingBasis.PER_LITER) {
                if (nextDefaultUnit === product_entity_1.MeasurementUnit.UNIDADE &&
                    (!nextUnitVolumeLiters || nextUnitVolumeLiters <= 0)) {
                    throw new common_1.ConflictException(await this.i18n.translate('products.validation.per_liter_requires_unit_liters', { lang }));
                }
                if (nextDefaultUnit === product_entity_1.MeasurementUnit.GALAO &&
                    (!nextGallonVolumeLiters || nextGallonVolumeLiters <= 0)) {
                    throw new common_1.ConflictException(await this.i18n.translate('products.validation.per_liter_requires_gallon_liters', { lang }));
                }
            }
            await this.productRepo.update({ id: existing.id }, {
                name: data.name ?? existing.name,
                code: typeof data.code === 'undefined'
                    ? existing.code
                    : (data.code ?? null),
                kind: data.kind ?? existing.kind,
                category: nextCategory,
                defaultUnit: nextDefaultUnit,
                pricingBasis: nextPricingBasis,
                unitVolumeLiters: typeof data.unitVolumeLiters === 'number'
                    ? data.unitVolumeLiters.toString()
                    : existing.unitVolumeLiters,
                gallonVolumeLiters: typeof data.gallonVolumeLiters === 'number'
                    ? data.gallonVolumeLiters.toString()
                    : existing.gallonVolumeLiters,
                costPrice: typeof data.costPrice === 'number'
                    ? data.costPrice.toString()
                    : existing.costPrice,
                salePrice: typeof data.salePrice === 'number'
                    ? data.salePrice.toString()
                    : existing.salePrice,
                isActive: typeof data.isActive === 'boolean'
                    ? data.isActive
                    : existing.isActive,
                allowedUnits,
            });
            const updated = await this.productRepo.findOne({ where: { id } });
            if (updated) {
                await this.recordProductAudit(requesterId, existing.id, 'update', updated.name, productToAuditSnapshot(existing), productToAuditSnapshot(updated));
            }
            const message = await this.i18n.translate('products.updated', { lang });
            return { message, data: updated ? this.withMargin(updated) : null };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('products.code_already_exists', {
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
        const existing = await this.productRepo.findOne({ where });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('products.not_found', { lang }));
        }
        await this.productRepo.update({ id: existing.id }, { deletedAt: new Date() });
        await this.recordProductAudit(requesterId, existing.id, 'delete', existing.name, productToAuditSnapshot(existing), {
            ...productToAuditSnapshot(existing),
            deletedAt: new Date().toISOString(),
        });
        const message = await this.i18n.translate('products.deleted', { lang });
        return { message };
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(1, (0, typeorm_1.InjectRepository)(product_audit_entity_1.ProductAudit)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], ProductsService);
//# sourceMappingURL=products.service.js.map