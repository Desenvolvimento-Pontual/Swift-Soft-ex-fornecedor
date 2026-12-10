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
exports.StorageBalancesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const typeorm_2 = require("typeorm");
const storage_balance_entity_1 = require("./storage-balance.entity");
const storage_movement_entity_1 = require("../movements/storage-movement.entity");
const access_service_1 = require("../common/access.service");
const movements_service_1 = require("../movements/movements.service");
const node_crypto_1 = require("node:crypto");
let StorageBalancesService = class StorageBalancesService {
    constructor(access, movements, i18n, balanceRepo) {
        this.access = access;
        this.movements = movements;
        this.i18n = i18n;
        this.balanceRepo = balanceRepo;
    }
    async hydrateBalanceUnits(balance) {
        const product = await this.access.assertProduct(balance.companyId, balance.productId);
        balance.measurementUnit = product.defaultUnit;
        if (!balance.systemQuantity || balance.systemQuantity === '0') {
            balance.systemQuantity = String(this.access.convertLitersToUnitQuantity(product, this.access.toNum(balance.systemLiters20c)));
        }
        if (!balance.physicalQuantity || balance.physicalQuantity === '0') {
            balance.physicalQuantity = String(this.access.convertLitersToUnitQuantity(product, this.access.toNum(balance.physicalLiters20c)));
        }
        if (!balance.reservedQuantity || balance.reservedQuantity === '0') {
            balance.reservedQuantity = String(this.access.convertLitersToUnitQuantity(product, this.access.toNum(balance.reservedLiters20c)));
        }
        this.access.syncBalanceNumbers(balance);
        return { balance, product };
    }
    toBalanceResponse(balance) {
        return {
            ...balance,
            quantity: balance.systemQuantity,
            physicalQuantityValue: balance.physicalQuantity,
            reservedQuantityValue: balance.reservedQuantity,
            availableQuantityValue: balance.availableQuantity,
            varianceQuantityValue: balance.varianceQuantity,
            unit: balance.measurementUnit,
        };
    }
    async createBalance(data, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        await this.access.assertFacility(companyId, data.facilityId);
        if (data.tankId)
            await this.access.assertTank(companyId, data.tankId);
        const product = await this.access.assertProduct(companyId, data.productId);
        const systemQty = typeof data.systemQuantity === 'number'
            ? data.systemQuantity
            : this.access.convertLitersToUnitQuantity(product, Number(data.systemLiters20c ?? 0));
        const systemLiters = typeof data.systemQuantity === 'number'
            ? this.access.convertUnitQuantityToLiters(product, data.systemQuantity, product.defaultUnit)
            : Number(data.systemLiters20c ?? 0);
        const physicalQty = typeof data.physicalQuantity === 'number'
            ? data.physicalQuantity
            : this.access.convertLitersToUnitQuantity(product, Number(data.physicalLiters20c ?? 0));
        const physicalLiters = typeof data.physicalQuantity === 'number'
            ? this.access.convertUnitQuantityToLiters(product, data.physicalQuantity, product.defaultUnit)
            : Number(data.physicalLiters20c ?? 0);
        const reservedQty = typeof data.reservedQuantity === 'number'
            ? data.reservedQuantity
            : this.access.convertLitersToUnitQuantity(product, Number(data.reservedLiters20c ?? 0));
        const reservedLiters = typeof data.reservedQuantity === 'number'
            ? this.access.convertUnitQuantityToLiters(product, data.reservedQuantity, product.defaultUnit)
            : Number(data.reservedLiters20c ?? 0);
        const row = this.balanceRepo.create({
            id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
            companyId,
            facilityId: data.facilityId,
            tankId: data.tankId ?? null,
            productId: data.productId,
            lotCode: data.lotCode ?? null,
            measurementUnit: product.defaultUnit,
            systemQuantity: String(systemQty),
            systemLiters20c: String(systemLiters),
            physicalQuantity: String(physicalQty),
            physicalLiters20c: String(physicalLiters),
            reservedQuantity: String(reservedQty),
            reservedLiters20c: String(reservedLiters),
            availableLiters20c: '0',
            availableQuantity: '0',
            varianceLiters20c: '0',
            varianceQuantity: '0',
            acceptableVarianceLiters20c: String(data.acceptableVarianceLiters20c ?? 0),
        });
        this.access.syncBalanceNumbers(row);
        const saved = await this.balanceRepo.save(row);
        return {
            message: 'Saldo criado com sucesso',
            data: this.toBalanceResponse(saved),
        };
    }
    async listBalances(query, requesterId) {
        const { page = 1, limit = 10, facilityId, tankId, productId, lotCode, sortBy = 'updatedAt', sortOrder = 'desc', } = query;
        const companyId = await this.access.requesterCompanyId(requesterId);
        const qb = this.balanceRepo
            .createQueryBuilder('b')
            .leftJoinAndSelect('b.facility', 'facility')
            .leftJoinAndSelect('b.tank', 'tank')
            .leftJoinAndSelect('b.product', 'product')
            .where('b.deletedAt IS NULL');
        if (companyId)
            qb.andWhere('b.companyId = :cid', { cid: companyId });
        if (facilityId)
            qb.andWhere('b.facilityId = :fid', { fid: facilityId });
        if (tankId)
            qb.andWhere('b.tankId = :tid', { tid: tankId });
        if (productId)
            qb.andWhere('b.productId = :pid', { pid: productId });
        if (typeof lotCode !== 'undefined')
            qb.andWhere('b.lotCode = :lot', { lot: lotCode });
        const map = {
            updatedAt: 'b.updatedAt',
            availableLiters20c: 'b.availableLiters20c',
            varianceLiters20c: 'b.varianceLiters20c',
            availableQuantity: 'b.availableQuantity',
            varianceQuantity: 'b.varianceQuantity',
        };
        qb.orderBy(map[sortBy] ?? 'b.updatedAt', sortOrder.toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        return {
            message: rows.length
                ? 'Saldos listados com sucesso'
                : 'Nenhum saldo encontrado',
            data: await Promise.all(rows.map(async (row) => {
                await this.hydrateBalanceUnits(row);
                return this.toBalanceResponse(row);
            })),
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
    async findBalance(id, requesterId) {
        const companyId = await this.access.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const row = await this.balanceRepo.findOne({ where });
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        await this.hydrateBalanceUnits(row);
        return {
            message: 'Saldo encontrado com sucesso',
            data: this.toBalanceResponse(row),
        };
    }
    async updateBalance(id, data, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const existing = await this.balanceRepo.findOne({
            where: { id, companyId, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        const { product } = await this.hydrateBalanceUnits(existing);
        existing.physicalQuantity =
            typeof data.physicalQuantity === 'undefined'
                ? existing.physicalQuantity
                : String(data.physicalQuantity);
        existing.physicalLiters20c =
            typeof data.physicalQuantity === 'number'
                ? String(this.access.convertUnitQuantityToLiters(product, data.physicalQuantity, existing.measurementUnit ?? product.defaultUnit))
                : typeof data.physicalLiters20c === 'undefined'
                    ? existing.physicalLiters20c
                    : String(data.physicalLiters20c);
        existing.acceptableVarianceLiters20c =
            typeof data.acceptableVarianceLiters20c === 'undefined'
                ? existing.acceptableVarianceLiters20c
                : String(data.acceptableVarianceLiters20c);
        this.access.syncBalanceNumbers(existing);
        const updated = await this.balanceRepo.save(existing);
        await this.hydrateBalanceUnits(updated);
        return {
            message: 'Saldo atualizado com sucesso',
            data: this.toBalanceResponse(updated),
        };
    }
    async removeBalance(id, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const existing = await this.balanceRepo.findOne({
            where: { id, companyId, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        await this.balanceRepo.update({ id: existing.id }, { deletedAt: new Date() });
        return { message: 'Saldo removido com sucesso' };
    }
    async reconcileBalance(id, data, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const existing = await this.balanceRepo.findOne({
            where: { id, companyId, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        return this.balanceRepo.manager.transaction(async (manager) => {
            const balanceRepo = manager.getRepository(storage_balance_entity_1.StorageBalance);
            const current = await balanceRepo.findOne({
                where: { id: existing.id, companyId, deletedAt: null },
            });
            if (!current) {
                throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                    lang: this.access.getLang(),
                }));
            }
            const { product } = await this.hydrateBalanceUnits(current);
            const physicalQty = typeof data.physicalQuantity === 'number'
                ? data.physicalQuantity
                : this.access.convertLitersToUnitQuantity(product, Number(data.physicalLiters20c));
            const physicalLiters = typeof data.physicalQuantity === 'number'
                ? this.access.convertUnitQuantityToLiters(product, data.physicalQuantity, current.measurementUnit ?? product.defaultUnit)
                : Number(data.physicalLiters20c);
            const system = this.access.toNum(current.systemLiters20c);
            const physical = physicalLiters;
            const variance = physical - system;
            current.physicalQuantity = String(physicalQty);
            current.physicalLiters20c = String(physicalLiters);
            current.lastReconciledAt = new Date();
            this.access.syncBalanceNumbers(current);
            await balanceRepo.save(current);
            const acceptable = this.access.toNum(current.acceptableVarianceLiters20c);
            if (Math.abs(variance) > acceptable && data.applyAdjustment) {
                const adjustmentQty = Math.abs(variance);
                await this.movements.upsertAndApplyMovement(companyId, {
                    facilityId: current.facilityId,
                    tankId: current.tankId,
                    productId: current.productId,
                    movementType: storage_movement_entity_1.StorageMovementType.RECONCILIATION_ADJUSTMENT,
                    direction: variance >= 0
                        ? storage_movement_entity_1.StorageMovementDirection.IN
                        : storage_movement_entity_1.StorageMovementDirection.OUT,
                    quantityLiters20c: adjustmentQty,
                    lotCode: current.lotCode,
                    notes: data.notes ?? 'Ajuste manual por conciliacao',
                }, adjustmentQty, requesterId, manager);
            }
            const updated = await balanceRepo.findOne({ where: { id: current.id } });
            return {
                message: Math.abs(variance) > acceptable && !data.applyAdjustment
                    ? 'Conciliacao registrada com divergencia fora da tolerancia'
                    : 'Conciliacao executada com sucesso',
                data: updated
                    ? this.toBalanceResponse(await this.hydrateBalanceUnits(updated).then((r) => r.balance))
                    : updated,
            };
        });
    }
};
exports.StorageBalancesService = StorageBalancesService;
exports.StorageBalancesService = StorageBalancesService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, typeorm_1.InjectRepository)(storage_balance_entity_1.StorageBalance)),
    __metadata("design:paramtypes", [access_service_1.StorageAccessService,
        movements_service_1.StorageMovementsService,
        nestjs_i18n_1.I18nService,
        typeorm_2.Repository])
], StorageBalancesService);
//# sourceMappingURL=balances.service.js.map