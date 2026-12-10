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
exports.StorageAccessService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const typeorm_2 = require("typeorm");
const product_entity_1 = require("../../../administration/products/product.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
const storage_balance_entity_1 = require("../balances/storage-balance.entity");
const storage_facility_entity_1 = require("../facilities/storage-facility.entity");
const storage_tank_entity_1 = require("../tanks/storage-tank.entity");
let StorageAccessService = class StorageAccessService {
    constructor(facilityRepo, tankRepo, balanceRepo, userRepo, productRepo, i18n) {
        this.facilityRepo = facilityRepo;
        this.tankRepo = tankRepo;
        this.balanceRepo = balanceRepo;
        this.userRepo = userRepo;
        this.productRepo = productRepo;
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
    async mustCompanyId(requesterId, lang) {
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        return companyId;
    }
    async assertFacility(companyId, facilityId) {
        const facility = await this.facilityRepo.findOne({
            where: { id: facilityId, companyId, deletedAt: null },
        });
        if (!facility) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        return facility;
    }
    async assertTank(companyId, tankId) {
        const tank = await this.tankRepo.findOne({
            where: { id: tankId, companyId, deletedAt: null },
        });
        if (!tank) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        return tank;
    }
    async assertProduct(companyId, productId) {
        const product = await this.productRepo.findOne({
            where: { id: productId, companyId, deletedAt: null },
        });
        if (!product) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang: this.getLang() }));
        }
        if (product.kind !== product_entity_1.ProductKind.PRODUCT) {
            throw new common_1.BadRequestException('somente produtos fisicos (kind=PRODUCT) podem ser usados na armazenagem');
        }
        if (!product.isActive) {
            throw new common_1.BadRequestException('produto inativo nao pode ser usado na armazenagem');
        }
        return product;
    }
    toNum(v) {
        return Number(v || 0);
    }
    convertLitersToUnitQuantity(product, liters) {
        if (product.defaultUnit === product_entity_1.MeasurementUnit.LITRO)
            return liters;
        return liters;
    }
    convertUnitQuantityToLiters(product, quantity, unit) {
        const effectiveUnit = unit ?? product.defaultUnit;
        if (effectiveUnit === product_entity_1.MeasurementUnit.LITRO)
            return quantity;
        return quantity;
    }
    syncBalanceNumbers(balance) {
        if (balance.measurementUnit === product_entity_1.MeasurementUnit.LITRO) {
            const system = this.toNum(balance.systemLiters20c);
            const reserved = this.toNum(balance.reservedLiters20c);
            const physical = this.toNum(balance.physicalLiters20c);
            balance.availableLiters20c = String(Math.max(system - reserved, 0));
            balance.varianceLiters20c = String(physical - system);
        }
        else {
            balance.availableLiters20c = null;
            balance.varianceLiters20c = null;
        }
        const systemQty = this.toNum(balance.systemQuantity);
        const reservedQty = this.toNum(balance.reservedQuantity);
        const physicalQty = this.toNum(balance.physicalQuantity);
        balance.availableQuantity = String(Math.max(systemQty - reservedQty, 0));
        balance.varianceQuantity = String(physicalQty - systemQty);
    }
};
exports.StorageAccessService = StorageAccessService;
exports.StorageAccessService = StorageAccessService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(storage_facility_entity_1.StorageFacility)),
    __param(1, (0, typeorm_1.InjectRepository)(storage_tank_entity_1.StorageTank)),
    __param(2, (0, typeorm_1.InjectRepository)(storage_balance_entity_1.StorageBalance)),
    __param(3, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(4, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], StorageAccessService);
//# sourceMappingURL=access.service.js.map