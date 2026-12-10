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
exports.StorageMovementsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const typeorm_2 = require("typeorm");
const storage_movement_entity_1 = require("./storage-movement.entity");
const storage_movement_document_entity_1 = require("./storage-movement-document.entity");
const storage_balance_entity_1 = require("../balances/storage-balance.entity");
const storage_facility_entity_1 = require("../facilities/storage-facility.entity");
const storage_tank_entity_1 = require("../tanks/storage-tank.entity");
const product_entity_1 = require("../../../administration/products/product.entity");
const access_service_1 = require("../common/access.service");
let StorageMovementsService = class StorageMovementsService {
    constructor(access, i18n, movementRepo, movementDocumentRepo, balanceRepo) {
        this.access = access;
        this.i18n = i18n;
        this.movementRepo = movementRepo;
        this.movementDocumentRepo = movementDocumentRepo;
        this.balanceRepo = balanceRepo;
        this.transferTypes = new Set([
            storage_movement_entity_1.StorageMovementType.TRANSFER_IN,
            storage_movement_entity_1.StorageMovementType.TRANSFER_OUT,
        ]);
    }
    assertFacilityOperational(facility) {
        if (facility.status === storage_facility_entity_1.StorageFacilityStatus.INACTIVE) {
            throw new common_1.BadRequestException('base inativa nao permite movimentacao');
        }
        if (facility.status === storage_facility_entity_1.StorageFacilityStatus.BLOCKED) {
            throw new common_1.BadRequestException('base bloqueada nao permite movimentacao');
        }
    }
    assertTankOperational(tank) {
        if (tank.status === storage_tank_entity_1.StorageTankStatus.INACTIVE) {
            throw new common_1.BadRequestException('tanque inativo nao permite movimentacao');
        }
        if (tank.status === storage_tank_entity_1.StorageTankStatus.MAINTENANCE) {
            throw new common_1.BadRequestException('tanque em manutencao nao permite movimentacao');
        }
        if (tank.status === storage_tank_entity_1.StorageTankStatus.BLOCKED) {
            throw new common_1.BadRequestException('tanque bloqueado nao permite movimentacao');
        }
    }
    hasTransferCounterparty(data) {
        return Boolean(data.counterpartyFacilityId || data.counterpartyTankId);
    }
    requiresLotCode(data) {
        return data.movementType === storage_movement_entity_1.StorageMovementType.RECEIPT;
    }
    movementRuleCheck(data) {
        const expected = {
            [storage_movement_entity_1.StorageMovementType.RECEIPT]: storage_movement_entity_1.StorageMovementDirection.IN,
            [storage_movement_entity_1.StorageMovementType.TRANSFER_IN]: storage_movement_entity_1.StorageMovementDirection.IN,
            [storage_movement_entity_1.StorageMovementType.RESERVATION_RELEASE]: storage_movement_entity_1.StorageMovementDirection.IN,
            [storage_movement_entity_1.StorageMovementType.ISSUE]: storage_movement_entity_1.StorageMovementDirection.OUT,
            [storage_movement_entity_1.StorageMovementType.TRANSFER_OUT]: storage_movement_entity_1.StorageMovementDirection.OUT,
            [storage_movement_entity_1.StorageMovementType.RESERVATION]: storage_movement_entity_1.StorageMovementDirection.OUT,
            [storage_movement_entity_1.StorageMovementType.RECONCILIATION_ADJUSTMENT]: data.direction,
        };
        if (data.movementType !== storage_movement_entity_1.StorageMovementType.RECONCILIATION_ADJUSTMENT &&
            expected[data.movementType] !== data.direction) {
            throw new common_1.BadRequestException('direction nao condiz com movementType');
        }
        if ((data.movementType === storage_movement_entity_1.StorageMovementType.RESERVATION ||
            data.movementType === storage_movement_entity_1.StorageMovementType.ISSUE) &&
            !data.orderReferenceId) {
            throw new common_1.BadRequestException('orderReferenceId obrigatorio para reserva/baixa');
        }
        if (this.requiresLotCode(data) && !data.lotCode) {
            throw new common_1.BadRequestException('lotCode obrigatorio para recebimento');
        }
        if (this.transferTypes.has(data.movementType) &&
            !this.hasTransferCounterparty(data)) {
            throw new common_1.BadRequestException('transferencia exige dados de origem/destino');
        }
        if (this.transferTypes.has(data.movementType) &&
            data.counterpartyTankId &&
            !data.counterpartyFacilityId) {
            throw new common_1.BadRequestException('counterpartyFacilityId obrigatorio quando counterpartyTankId informado');
        }
    }
    resolveQuantityLiters20c(data, product) {
        if (typeof data.quantityLiters20c === 'number') {
            return data.quantityLiters20c;
        }
        if (typeof data.quantity === 'number' &&
            typeof data.measurementUnit !== 'undefined') {
            if (!product.allowedUnits?.includes(data.measurementUnit)) {
                throw new common_1.BadRequestException('measurementUnit nao permitida para o produto informado');
            }
            if (data.measurementUnit === product_entity_1.MeasurementUnit.LITRO ||
                data.measurementUnit === product_entity_1.MeasurementUnit.UNIDADE ||
                data.measurementUnit === product_entity_1.MeasurementUnit.GALAO) {
                return data.quantity;
            }
        }
        throw new common_1.BadRequestException('quantidade invalida: informe quantityLiters20c ou quantity com measurementUnit');
    }
    resolveOriginalQuantity(data) {
        if (typeof data.quantity === 'number') {
            return {
                quantityValue: data.quantity,
                measurementUnit: data.measurementUnit ?? null,
            };
        }
        if (typeof data.quantityLiters20c === 'number') {
            return {
                quantityValue: data.quantityLiters20c,
                measurementUnit: product_entity_1.MeasurementUnit.LITRO,
            };
        }
        return {
            quantityValue: null,
            measurementUnit: null,
        };
    }
    resolveOperationalQuantity(product, data, quantityLiters20c) {
        if (typeof data.quantity === 'number') {
            return data.quantity;
        }
        return this.access.convertLitersToUnitQuantity(product, quantityLiters20c);
    }
    async recalculateBalanceAfterMovementDelete(manager, movement) {
        const balanceRepo = manager.getRepository(storage_balance_entity_1.StorageBalance);
        const movementRepo = manager.getRepository(storage_movement_entity_1.StorageMovement);
        const product = await this.access.assertProduct(movement.companyId, movement.productId);
        const balance = await balanceRepo.findOne({
            where: {
                companyId: movement.companyId,
                facilityId: movement.facilityId,
                tankId: movement.tankId ?? null,
                productId: movement.productId,
                lotCode: movement.lotCode ?? null,
                deletedAt: null,
            },
        });
        if (!balance)
            return;
        const aggregate = await movementRepo
            .createQueryBuilder('m')
            .select(`COALESCE(SUM(CASE
          WHEN m.movementType IN (:...systemInTypes) THEN COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          WHEN m.movementType IN (:...systemOutTypes) THEN -COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          WHEN m.movementType = :reconType AND m.direction = :dirIn THEN COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          WHEN m.movementType = :reconType AND m.direction = :dirOut THEN -COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          ELSE 0
        END), 0)`, 'system')
            .addSelect(`COALESCE(SUM(CASE
          WHEN m.movementType = :reservationType THEN COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          WHEN m.movementType IN (:...reservedOutTypes) THEN -COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          ELSE 0
        END), 0)`, 'reserved')
            .where('m.deletedAt IS NULL')
            .andWhere('m.companyId = :companyId', { companyId: movement.companyId })
            .andWhere('m.facilityId = :facilityId', {
            facilityId: movement.facilityId,
        })
            .andWhere('m.productId = :productId', { productId: movement.productId })
            .andWhere(movement.tankId ? 'm.tankId = :tankId' : 'm.tankId IS NULL', movement.tankId ? { tankId: movement.tankId } : {})
            .andWhere(typeof movement.lotCode === 'string'
            ? 'm.lotCode = :lotCode'
            : 'm.lotCode IS NULL', typeof movement.lotCode === 'string'
            ? { lotCode: movement.lotCode }
            : {})
            .setParameters({
            systemInTypes: [
                storage_movement_entity_1.StorageMovementType.RECEIPT,
                storage_movement_entity_1.StorageMovementType.TRANSFER_IN,
            ],
            systemOutTypes: [
                storage_movement_entity_1.StorageMovementType.TRANSFER_OUT,
                storage_movement_entity_1.StorageMovementType.ISSUE,
                storage_movement_entity_1.StorageMovementType.RESERVATION,
            ],
            reconType: storage_movement_entity_1.StorageMovementType.RECONCILIATION_ADJUSTMENT,
            dirIn: storage_movement_entity_1.StorageMovementDirection.IN,
            dirOut: storage_movement_entity_1.StorageMovementDirection.OUT,
            reservationType: storage_movement_entity_1.StorageMovementType.RESERVATION,
            reservedOutTypes: [
                storage_movement_entity_1.StorageMovementType.RESERVATION_RELEASE,
                storage_movement_entity_1.StorageMovementType.ISSUE,
            ],
        })
            .getRawOne();
        const aggregateSystem = Number(aggregate?.system ?? 0);
        const aggregateReserved = Math.max(Number(aggregate?.reserved ?? 0), 0);
        if (product.defaultUnit === product_entity_1.MeasurementUnit.LITRO) {
            balance.systemLiters20c = String(aggregateSystem);
            balance.reservedLiters20c = String(aggregateReserved);
            balance.physicalLiters20c = String(this.access.toNum(balance.physicalLiters20c));
        }
        else {
            balance.systemLiters20c = null;
            balance.reservedLiters20c = null;
            balance.physicalLiters20c = null;
            balance.availableLiters20c = null;
            balance.varianceLiters20c = null;
        }
        balance.measurementUnit = product.defaultUnit;
        balance.systemQuantity = String(aggregateSystem);
        balance.reservedQuantity = String(aggregateReserved);
        balance.physicalQuantity = String(this.access.toNum(balance.physicalQuantity));
        this.access.syncBalanceNumbers(balance);
        await balanceRepo.save(balance);
    }
    async recalculateBalanceForScope(manager, scope) {
        const balanceRepo = manager.getRepository(storage_balance_entity_1.StorageBalance);
        const movementRepo = manager.getRepository(storage_movement_entity_1.StorageMovement);
        const product = await this.access.assertProduct(scope.companyId, scope.productId);
        const balance = await balanceRepo.findOne({
            where: {
                companyId: scope.companyId,
                facilityId: scope.facilityId,
                tankId: scope.tankId,
                productId: scope.productId,
                lotCode: scope.lotCode,
                deletedAt: null,
            },
        });
        if (!balance)
            return;
        const aggregate = await movementRepo
            .createQueryBuilder('m')
            .select(`COALESCE(SUM(CASE
          WHEN m.movementType IN (:...systemInTypes) THEN COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          WHEN m.movementType IN (:...systemOutTypes) THEN -COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          WHEN m.movementType = :reconType AND m.direction = :dirIn THEN COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          WHEN m.movementType = :reconType AND m.direction = :dirOut THEN -COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          ELSE 0 END), 0)`, 'system')
            .addSelect(`COALESCE(SUM(CASE
          WHEN m.movementType = :reservationType THEN COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          WHEN m.movementType IN (:...reservedOutTypes) THEN -COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
          ELSE 0 END), 0)`, 'reserved')
            .where('m.deletedAt IS NULL')
            .andWhere('m.companyId = :companyId', { companyId: scope.companyId })
            .andWhere('m.facilityId = :facilityId', { facilityId: scope.facilityId })
            .andWhere('m.productId = :productId', { productId: scope.productId })
            .andWhere(scope.tankId ? 'm.tankId = :tankId' : 'm.tankId IS NULL', scope.tankId ? { tankId: scope.tankId } : {})
            .andWhere(typeof scope.lotCode === 'string'
            ? 'm.lotCode = :lotCode'
            : 'm.lotCode IS NULL', typeof scope.lotCode === 'string' ? { lotCode: scope.lotCode } : {})
            .setParameters({
            systemInTypes: [
                storage_movement_entity_1.StorageMovementType.RECEIPT,
                storage_movement_entity_1.StorageMovementType.TRANSFER_IN,
            ],
            systemOutTypes: [
                storage_movement_entity_1.StorageMovementType.TRANSFER_OUT,
                storage_movement_entity_1.StorageMovementType.ISSUE,
                storage_movement_entity_1.StorageMovementType.RESERVATION,
            ],
            reconType: storage_movement_entity_1.StorageMovementType.RECONCILIATION_ADJUSTMENT,
            dirIn: storage_movement_entity_1.StorageMovementDirection.IN,
            dirOut: storage_movement_entity_1.StorageMovementDirection.OUT,
            reservationType: storage_movement_entity_1.StorageMovementType.RESERVATION,
            reservedOutTypes: [
                storage_movement_entity_1.StorageMovementType.RESERVATION_RELEASE,
                storage_movement_entity_1.StorageMovementType.ISSUE,
            ],
        })
            .getRawOne();
        const system = Number(aggregate?.system ?? 0);
        const reserved = Math.max(Number(aggregate?.reserved ?? 0), 0);
        balance.measurementUnit = product.defaultUnit;
        balance.systemQuantity = String(system);
        balance.reservedQuantity = String(reserved);
        if (product.defaultUnit === product_entity_1.MeasurementUnit.LITRO) {
            balance.systemLiters20c = String(system);
            balance.reservedLiters20c = String(reserved);
        }
        else {
            balance.systemLiters20c = null;
            balance.reservedLiters20c = null;
        }
        this.access.syncBalanceNumbers(balance);
        await balanceRepo.save(balance);
    }
    async upsertAndApplyMovement(companyId, data, quantityLiters20c, requesterId, externalManager) {
        const manager = externalManager ?? this.balanceRepo.manager;
        const balanceRepo = manager.getRepository(storage_balance_entity_1.StorageBalance);
        const movementRepo = manager.getRepository(storage_movement_entity_1.StorageMovement);
        const balanceWhere = {
            companyId,
            facilityId: data.facilityId,
            productId: data.productId,
            lotCode: data.lotCode ?? null,
            deletedAt: null,
            tankId: data.tankId ?? null,
        };
        let balance = await balanceRepo.findOne({ where: balanceWhere });
        const product = await this.access.assertProduct(companyId, data.productId);
        const originalQuantity = this.resolveOriginalQuantity(data);
        const qtyOperational = this.resolveOperationalQuantity(product, data, quantityLiters20c);
        let reservedByOrder = 0;
        if (data.orderReferenceId) {
            const raw = await movementRepo
                .createQueryBuilder('m')
                .select(`COALESCE(SUM(CASE
             WHEN m.movementType = :reservation THEN COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
             WHEN m.movementType = :release THEN -COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
             WHEN m.movementType = :issue THEN -COALESCE(m.quantity_value::numeric, m.quantity_liters_20c::numeric, 0)
             ELSE 0 END), 0)`, 'reserved')
                .where('m.deletedAt IS NULL')
                .andWhere('m.companyId = :companyId', { companyId })
                .andWhere('m.facilityId = :facilityId', { facilityId: data.facilityId })
                .andWhere('m.productId = :productId', { productId: data.productId })
                .andWhere('m.orderReferenceId = :orderReferenceId', {
                orderReferenceId: data.orderReferenceId,
            })
                .andWhere(data.tankId ? 'm.tankId = :tankId' : 'm.tankId IS NULL', data.tankId ? { tankId: data.tankId } : {})
                .andWhere(typeof data.lotCode === 'string'
                ? 'm.lotCode = :lotCode'
                : 'm.lotCode IS NULL', typeof data.lotCode === 'string' ? { lotCode: data.lotCode } : {})
                .setParameters({
                reservation: storage_movement_entity_1.StorageMovementType.RESERVATION,
                release: storage_movement_entity_1.StorageMovementType.RESERVATION_RELEASE,
                issue: storage_movement_entity_1.StorageMovementType.ISSUE,
            })
                .getRawOne();
            reservedByOrder = Number(raw?.reserved ?? 0);
        }
        if (!balance) {
            const facility = await manager.getRepository(storage_facility_entity_1.StorageFacility).findOne({
                where: { id: data.facilityId, companyId, deletedAt: null },
            });
            if (!facility) {
                throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                    lang: this.access.getLang(),
                }));
            }
            balance = balanceRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                facilityId: data.facilityId,
                tankId: data.tankId ?? null,
                productId: data.productId,
                lotCode: data.lotCode ?? null,
                measurementUnit: product.defaultUnit,
                systemLiters20c: product.defaultUnit === product_entity_1.MeasurementUnit.LITRO ? '0' : null,
                systemQuantity: '0',
                physicalLiters20c: product.defaultUnit === product_entity_1.MeasurementUnit.LITRO ? '0' : null,
                physicalQuantity: '0',
                reservedLiters20c: product.defaultUnit === product_entity_1.MeasurementUnit.LITRO ? '0' : null,
                reservedQuantity: '0',
                availableLiters20c: product.defaultUnit === product_entity_1.MeasurementUnit.LITRO ? '0' : null,
                availableQuantity: '0',
                varianceLiters20c: product.defaultUnit === product_entity_1.MeasurementUnit.LITRO ? '0' : null,
                varianceQuantity: '0',
                acceptableVarianceLiters20c: facility.acceptableVarianceLiters20c ?? '0',
            });
        }
        const qty = Number(quantityLiters20c);
        const qtyQty = Number(qtyOperational);
        let system = this.access.toNum(balance.systemLiters20c);
        let systemQuantity = this.access.toNum(balance.systemQuantity);
        let reserved = this.access.toNum(balance.reservedLiters20c);
        let reservedQuantity = this.access.toNum(balance.reservedQuantity);
        const physical = this.access.toNum(balance.physicalLiters20c);
        const physicalQuantity = this.access.toNum(balance.physicalQuantity);
        switch (data.movementType) {
            case storage_movement_entity_1.StorageMovementType.RECEIPT:
            case storage_movement_entity_1.StorageMovementType.TRANSFER_IN:
                system += qty;
                systemQuantity += qtyQty;
                break;
            case storage_movement_entity_1.StorageMovementType.TRANSFER_OUT:
                if (system - reserved < qty) {
                    throw new common_1.BadRequestException('saldo disponivel insuficiente para transferencia');
                }
                system -= qty;
                systemQuantity -= qtyQty;
                break;
            case storage_movement_entity_1.StorageMovementType.RESERVATION:
                if (system - reserved < qty) {
                    throw new common_1.BadRequestException('saldo disponivel insuficiente para reserva');
                }
                reserved += qty;
                reservedQuantity += qtyQty;
                break;
            case storage_movement_entity_1.StorageMovementType.RESERVATION_RELEASE:
                if (reserved < qty) {
                    throw new common_1.BadRequestException('quantidade de reserva para liberar e invalida');
                }
                reserved -= qty;
                reservedQuantity -= qtyQty;
                break;
            case storage_movement_entity_1.StorageMovementType.ISSUE:
                if (system < qty) {
                    throw new common_1.BadRequestException('saldo de sistema insuficiente para baixa');
                }
                if (data.orderReferenceId && reservedByOrder < qty) {
                    throw new common_1.BadRequestException('baixa maior que a reserva ativa da negociacao');
                }
                system -= qty;
                systemQuantity -= qtyQty;
                reserved = Math.max(reserved - qty, 0);
                reservedQuantity = Math.max(reservedQuantity - qtyQty, 0);
                break;
            case storage_movement_entity_1.StorageMovementType.RECONCILIATION_ADJUSTMENT:
                system =
                    data.direction === storage_movement_entity_1.StorageMovementDirection.IN
                        ? system + qty
                        : system - qty;
                systemQuantity =
                    data.direction === storage_movement_entity_1.StorageMovementDirection.IN
                        ? systemQuantity + qtyQty
                        : systemQuantity - qtyQty;
                if (system < 0) {
                    throw new common_1.BadRequestException('ajuste deixa saldo de sistema negativo');
                }
                break;
            default:
                break;
        }
        if (product.defaultUnit === product_entity_1.MeasurementUnit.LITRO) {
            balance.systemLiters20c = String(system);
            balance.reservedLiters20c = String(reserved);
            balance.physicalLiters20c = String(physical);
        }
        else {
            balance.systemLiters20c = null;
            balance.reservedLiters20c = null;
            balance.physicalLiters20c = null;
            balance.availableLiters20c = null;
            balance.varianceLiters20c = null;
        }
        balance.systemQuantity = String(systemQuantity);
        balance.reservedQuantity = String(reservedQuantity);
        balance.physicalQuantity = String(physicalQuantity);
        balance.measurementUnit = product.defaultUnit;
        this.access.syncBalanceNumbers(balance);
        const savedBalance = await balanceRepo.save(balance);
        const movement = movementRepo.create({
            id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
            companyId,
            facilityId: data.facilityId,
            tankId: data.tankId ?? null,
            productId: data.productId,
            movementType: data.movementType,
            direction: data.direction,
            quantityLiters20c: originalQuantity.measurementUnit === product_entity_1.MeasurementUnit.LITRO
                ? String(quantityLiters20c)
                : null,
            quantityValue: originalQuantity.quantityValue === null
                ? null
                : String(originalQuantity.quantityValue),
            measurementUnit: originalQuantity.measurementUnit,
            lotCode: data.lotCode ?? null,
            orderReferenceId: data.orderReferenceId ?? null,
            relatedMovementId: data.relatedMovementId ?? null,
            counterpartyFacilityId: data.counterpartyFacilityId ?? null,
            counterpartyTankId: data.counterpartyTankId ?? null,
            notes: data.notes ?? null,
            occurredAt: data.occurredAt ?? new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        const savedMovement = await movementRepo.save(movement);
        if (data.sourceDocumentType || data.sourceDocumentId) {
            const document = manager.getRepository(storage_movement_document_entity_1.StorageMovementDocument).create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                movementId: savedMovement.id,
                documentType: data.sourceDocumentType ?? null,
                documentReferenceId: data.sourceDocumentId ?? null,
            });
            await manager.getRepository(storage_movement_document_entity_1.StorageMovementDocument).save(document);
        }
        return { movement: savedMovement, balance: savedBalance, requesterId };
    }
    async createMovement(data, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const facility = await this.access.assertFacility(companyId, data.facilityId);
        const product = await this.access.assertProduct(companyId, data.productId);
        const quantityLiters20c = this.resolveQuantityLiters20c(data, product);
        this.assertFacilityOperational(facility);
        if (data.tankId) {
            const tank = await this.access.assertTank(companyId, data.tankId);
            if (tank.facilityId !== data.facilityId) {
                throw new common_1.BadRequestException('tanque informado nao pertence a base');
            }
            this.assertTankOperational(tank);
            if (tank.defaultProductId && tank.defaultProductId !== data.productId) {
                throw new common_1.BadRequestException('produto nao permitido para o tanque');
            }
            const tankBalances = await this.balanceRepo.find({
                where: { companyId, tankId: tank.id, deletedAt: null },
            });
            const hasDifferentProduct = tankBalances.some((b) => this.access.toNum(b.systemLiters20c) > 0 &&
                b.productId !== data.productId);
            if (hasDifferentProduct) {
                throw new common_1.BadRequestException('tanque nao pode manter saldo de produtos diferentes');
            }
            if (!tank.allowsMultiLot) {
                const nonEmptyLot = tankBalances
                    .filter((b) => this.access.toNum(b.systemLiters20c) > 0)
                    .map((b) => b.lotCode ?? null);
                const lots = Array.from(new Set(nonEmptyLot));
                const incomingLot = data.lotCode ?? null;
                if (lots.length && !lots.includes(incomingLot)) {
                    throw new common_1.BadRequestException('tanque nao permite lote diferente (allowsMultiLot=false)');
                }
            }
            if (data.direction === storage_movement_entity_1.StorageMovementDirection.IN &&
                (data.movementType === storage_movement_entity_1.StorageMovementType.RECEIPT ||
                    data.movementType === storage_movement_entity_1.StorageMovementType.TRANSFER_IN ||
                    data.movementType === storage_movement_entity_1.StorageMovementType.RECONCILIATION_ADJUSTMENT)) {
                const currentInTank = tankBalances.reduce((sum, b) => sum + this.access.toNum(b.systemLiters20c), 0);
                const capacity = this.access.toNum(tank.capacityLiters20c);
                if (currentInTank + Number(quantityLiters20c) > capacity) {
                    throw new common_1.BadRequestException('movimentacao excede capacidade informada do tanque');
                }
            }
        }
        this.movementRuleCheck(data);
        return this.balanceRepo.manager.transaction(async (manager) => {
            const result = await this.upsertAndApplyMovement(companyId, data, quantityLiters20c, requesterId, manager);
            return { message: 'Movimentacao registrada com sucesso', data: result };
        });
    }
    async listMovements(query, requesterId) {
        const { page = 1, limit = 10, facilityId, tankId, productId, movementType, lotCode, orderReferenceId, sortBy = 'occurredAt', sortOrder = 'desc', } = query;
        const companyId = await this.access.requesterCompanyId(requesterId);
        const qb = this.movementRepo
            .createQueryBuilder('m')
            .leftJoinAndSelect('m.facility', 'facility')
            .leftJoinAndSelect('m.tank', 'tank')
            .leftJoinAndSelect('m.product', 'product')
            .where('m.deletedAt IS NULL');
        if (companyId)
            qb.andWhere('m.companyId = :cid', { cid: companyId });
        if (facilityId)
            qb.andWhere('m.facilityId = :fid', { fid: facilityId });
        if (tankId)
            qb.andWhere('m.tankId = :tid', { tid: tankId });
        if (productId)
            qb.andWhere('m.productId = :pid', { pid: productId });
        if (movementType)
            qb.andWhere('m.movementType = :mt', { mt: movementType });
        if (typeof lotCode !== 'undefined')
            qb.andWhere('m.lotCode = :lot', { lot: lotCode });
        if (orderReferenceId) {
            qb.andWhere('m.orderReferenceId = :orderReferenceId', {
                orderReferenceId,
            });
        }
        const map = {
            occurredAt: 'm.occurredAt',
            createdAt: 'm.createdAt',
        };
        qb.orderBy(map[sortBy] ?? 'm.occurredAt', sortOrder.toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        return {
            message: rows.length
                ? 'Movimentacoes listadas com sucesso'
                : 'Nenhuma movimentacao encontrada',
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
    async findMovement(id, requesterId) {
        const companyId = await this.access.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const row = await this.movementRepo.findOne({
            where,
            relations: ['facility', 'tank', 'product'],
        });
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        return { message: 'Movimentacao encontrada com sucesso', data: row };
    }
    async updateMovement(id, data, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const existing = await this.movementRepo.findOne({
            where: { id, companyId, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        const nextFacilityId = data.facilityId ?? existing.facilityId;
        const nextTankId = typeof data.tankId === 'undefined' ? existing.tankId : data.tankId;
        const nextProductId = data.productId ?? existing.productId;
        const nextMovementType = data.movementType ?? existing.movementType;
        const nextDirection = data.direction ?? existing.direction;
        const nextLotCode = typeof data.lotCode === 'undefined' ? existing.lotCode : data.lotCode;
        const nextOrderReferenceId = typeof data.orderReferenceId === 'undefined'
            ? existing.orderReferenceId
            : data.orderReferenceId;
        const nextMeasurementUnit = data.measurementUnit ?? existing.measurementUnit;
        const nextQuantityValue = typeof data.quantity === 'number'
            ? data.quantity
            : typeof data.quantityLiters20c === 'number'
                ? data.quantityLiters20c
                : Number(existing.quantityValue ?? existing.quantityLiters20c ?? 0);
        const nextQuantityLiters20c = nextMeasurementUnit === product_entity_1.MeasurementUnit.LITRO ? nextQuantityValue : null;
        const nextDataForRules = {
            facilityId: nextFacilityId,
            tankId: nextTankId,
            productId: nextProductId,
            movementType: nextMovementType,
            direction: nextDirection,
            quantity: nextQuantityValue,
            measurementUnit: nextMeasurementUnit ?? undefined,
            lotCode: nextLotCode,
            orderReferenceId: nextOrderReferenceId ?? undefined,
            relatedMovementId: typeof data.relatedMovementId === 'undefined'
                ? existing.relatedMovementId
                : data.relatedMovementId,
            counterpartyFacilityId: typeof data.counterpartyFacilityId === 'undefined'
                ? existing.counterpartyFacilityId
                : data.counterpartyFacilityId,
            counterpartyTankId: typeof data.counterpartyTankId === 'undefined'
                ? existing.counterpartyTankId
                : data.counterpartyTankId,
            notes: typeof data.notes === 'undefined' ? existing.notes : data.notes,
            occurredAt: data.occurredAt ?? existing.occurredAt,
        };
        await this.access.assertFacility(companyId, nextFacilityId);
        if (nextTankId) {
            const tank = await this.access.assertTank(companyId, nextTankId);
            if (tank.facilityId !== nextFacilityId) {
                throw new common_1.BadRequestException('tanque informado nao pertence a base');
            }
        }
        await this.access.assertProduct(companyId, nextProductId);
        this.movementRuleCheck(nextDataForRules);
        const oldScope = {
            companyId,
            facilityId: existing.facilityId,
            tankId: existing.tankId ?? null,
            productId: existing.productId,
            lotCode: existing.lotCode ?? null,
        };
        const newScope = {
            companyId,
            facilityId: nextFacilityId,
            tankId: nextTankId ?? null,
            productId: nextProductId,
            lotCode: nextLotCode ?? null,
        };
        await this.balanceRepo.manager.transaction(async (manager) => {
            await manager.getRepository(storage_movement_entity_1.StorageMovement).update({ id: existing.id }, {
                facilityId: nextFacilityId,
                tankId: nextTankId,
                productId: nextProductId,
                movementType: nextMovementType,
                direction: nextDirection,
                quantityValue: String(nextQuantityValue),
                quantityLiters20c: nextQuantityLiters20c === null
                    ? null
                    : String(nextQuantityLiters20c),
                measurementUnit: nextMeasurementUnit ?? null,
                lotCode: nextLotCode,
                orderReferenceId: nextOrderReferenceId ?? null,
                relatedMovementId: typeof data.relatedMovementId === 'undefined'
                    ? existing.relatedMovementId
                    : data.relatedMovementId,
                counterpartyFacilityId: typeof data.counterpartyFacilityId === 'undefined'
                    ? existing.counterpartyFacilityId
                    : data.counterpartyFacilityId,
                counterpartyTankId: typeof data.counterpartyTankId === 'undefined'
                    ? existing.counterpartyTankId
                    : data.counterpartyTankId,
                notes: typeof data.notes === 'undefined' ? existing.notes : data.notes,
                occurredAt: data.occurredAt ?? existing.occurredAt,
            });
            await this.recalculateBalanceForScope(manager, oldScope);
            await this.recalculateBalanceForScope(manager, newScope);
        });
        if (data.clearAllDocuments) {
            await this.movementDocumentRepo.update({
                movementId: existing.id,
                companyId,
                deletedAt: null,
            }, { deletedAt: new Date() });
        }
        else if (data.removeDocumentIds?.length) {
            const uniqueIds = [...new Set(data.removeDocumentIds)];
            const found = await this.movementDocumentRepo.find({
                where: {
                    id: (0, typeorm_2.In)(uniqueIds),
                    movementId: existing.id,
                    companyId,
                    deletedAt: null,
                },
                select: ['id'],
            });
            if (found.length !== uniqueIds.length) {
                throw new common_1.BadRequestException('Um ou mais documentos nao pertencem a esta movimentacao ou ja foram removidos');
            }
            await this.movementDocumentRepo.update({
                id: (0, typeorm_2.In)(uniqueIds),
                movementId: existing.id,
                companyId,
                deletedAt: null,
            }, { deletedAt: new Date() });
        }
        if ('sourceDocumentType' in data || 'sourceDocumentId' in data) {
            await this.movementDocumentRepo.update({ movementId: existing.id, deletedAt: null }, { deletedAt: new Date() });
            if (data.sourceDocumentType || data.sourceDocumentId) {
                await this.movementDocumentRepo.save(this.movementDocumentRepo.create({
                    id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                    companyId,
                    movementId: existing.id,
                    documentType: typeof data.sourceDocumentType === 'undefined'
                        ? null
                        : data.sourceDocumentType,
                    documentReferenceId: typeof data.sourceDocumentId === 'undefined'
                        ? null
                        : data.sourceDocumentId,
                    documentUrl: null,
                    documentNumber: null,
                    issueDate: null,
                    description: null,
                }));
            }
        }
        const updated = await this.movementRepo.findOne({
            where: { id: existing.id },
            relations: ['facility', 'tank', 'product'],
        });
        return { message: 'Movimentacao atualizada com sucesso', data: updated };
    }
    async attachDocumentToMovement(movementId, data, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const movement = await this.movementRepo.findOne({
            where: { id: movementId, companyId, deletedAt: null },
        });
        if (!movement) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        const document = this.movementDocumentRepo.create({
            id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
            companyId,
            movementId: movement.id,
            documentType: data.sourceDocumentType,
            documentReferenceId: data.sourceDocumentId,
            documentUrl: data.sourceDocumentUrl ?? null,
            documentNumber: data.number ?? data.documentNumber ?? null,
            issueDate: data.issuedAt ?? data.issueDate ?? null,
            description: data.description ?? data.notes ?? null,
        });
        const saved = await this.movementDocumentRepo.save(document);
        return { message: 'Documento vinculado com sucesso', data: saved };
    }
    async attachOrReplaceDocumentFromUpload(movementId, data, requesterId) {
        if (data.documentId) {
            return this.updateMovementDocument(movementId, data.documentId, {
                sourceDocumentType: data.sourceDocumentType,
                sourceDocumentId: data.sourceDocumentId,
                sourceDocumentUrl: data.sourceDocumentUrl ?? null,
                number: data.number,
                documentNumber: data.documentNumber,
                issuedAt: data.issuedAt,
                issueDate: data.issueDate,
                description: data.description ?? undefined,
                notes: data.notes ?? undefined,
            }, requesterId);
        }
        return this.attachDocumentToMovement(movementId, {
            sourceDocumentType: data.sourceDocumentType,
            sourceDocumentId: data.sourceDocumentId,
            sourceDocumentUrl: data.sourceDocumentUrl ?? null,
            number: data.number,
            documentNumber: data.documentNumber,
            issuedAt: data.issuedAt,
            issueDate: data.issueDate,
            description: data.description,
            notes: data.notes,
        }, requesterId);
    }
    async listMovementDocuments(movementId, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const movement = await this.movementRepo.findOne({
            where: { id: movementId, companyId, deletedAt: null },
        });
        if (!movement) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        const rows = await this.movementDocumentRepo.find({
            where: { movementId: movement.id, companyId, deletedAt: null },
            order: { createdAt: 'DESC' },
        });
        const data = rows.map((row) => ({
            ...row,
            number: row.documentNumber,
            issuedAt: row.issueDate,
            type: row.documentType,
            url: row.documentUrl,
            fileId: row.documentReferenceId,
        }));
        return {
            message: rows.length
                ? 'Documentos listados com sucesso'
                : 'Nenhum documento encontrado',
            data,
        };
    }
    async removeMovementDocument(movementId, documentId, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const movement = await this.movementRepo.findOne({
            where: { id: movementId, companyId, deletedAt: null },
        });
        if (!movement) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        const document = await this.movementDocumentRepo.findOne({
            where: {
                id: documentId,
                movementId: movement.id,
                companyId,
                deletedAt: null,
            },
        });
        if (!document) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        await this.movementDocumentRepo.update({ id: document.id }, { deletedAt: new Date() });
        return { message: 'Documento removido com sucesso' };
    }
    async updateMovementDocument(movementId, documentId, data, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const movement = await this.movementRepo.findOne({
            where: { id: movementId, companyId, deletedAt: null },
        });
        if (!movement) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        const existing = await this.movementDocumentRepo.findOne({
            where: {
                id: documentId,
                movementId: movement.id,
                companyId,
                deletedAt: null,
            },
        });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        await this.movementDocumentRepo.update({ id: existing.id }, {
            documentType: typeof data.sourceDocumentType === 'undefined'
                ? existing.documentType
                : data.sourceDocumentType,
            documentReferenceId: typeof data.sourceDocumentId === 'undefined'
                ? existing.documentReferenceId
                : data.sourceDocumentId,
            documentUrl: typeof data.sourceDocumentUrl === 'undefined'
                ? existing.documentUrl
                : data.sourceDocumentUrl,
            documentNumber: typeof data.number !== 'undefined'
                ? data.number
                : typeof data.documentNumber !== 'undefined'
                    ? data.documentNumber
                    : existing.documentNumber,
            issueDate: typeof data.issuedAt !== 'undefined'
                ? data.issuedAt
                : typeof data.issueDate !== 'undefined'
                    ? data.issueDate
                    : existing.issueDate,
            description: typeof data.description !== 'undefined'
                ? data.description
                : typeof data.notes !== 'undefined'
                    ? data.notes
                    : existing.description,
        });
        const updated = await this.movementDocumentRepo.findOne({
            where: { id: existing.id },
        });
        return { message: 'Documento atualizado com sucesso', data: updated };
    }
    async getMovementDocumentForPreview(movementId, documentId, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const movement = await this.movementRepo.findOne({
            where: { id: movementId, companyId, deletedAt: null },
        });
        if (!movement) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        const document = await this.movementDocumentRepo.findOne({
            where: {
                id: documentId,
                movementId: movement.id,
                companyId,
                deletedAt: null,
            },
        });
        if (!document) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        return document;
    }
    async removeMovement(id, requesterId) {
        const companyId = await this.access.mustCompanyId(requesterId, this.access.getLang());
        const movement = await this.movementRepo.findOne({
            where: { id, companyId, deletedAt: null },
        });
        if (!movement) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', {
                lang: this.access.getLang(),
            }));
        }
        await this.balanceRepo.manager.transaction(async (manager) => {
            await manager
                .getRepository(storage_movement_entity_1.StorageMovement)
                .update({ id: movement.id }, { deletedAt: new Date() });
            await manager
                .getRepository(storage_movement_document_entity_1.StorageMovementDocument)
                .update({ movementId: movement.id, deletedAt: null }, { deletedAt: new Date() });
            await this.recalculateBalanceAfterMovementDelete(manager, movement);
        });
        return { message: 'Movimentacao removida com sucesso' };
    }
    async reserveForConcludedNegotiation(params, requesterId) {
        const data = {
            facilityId: params.stock.facilityId,
            tankId: params.stock.tankId ?? null,
            productId: params.stock.productId,
            movementType: storage_movement_entity_1.StorageMovementType.RESERVATION,
            direction: storage_movement_entity_1.StorageMovementDirection.OUT,
            quantityLiters20c: params.stock.quantityLiters20c,
            lotCode: params.stock.lotCode ?? null,
            orderReferenceId: params.negotiationId,
            sourceDocumentType: 'negotiation',
            sourceDocumentId: params.negotiationId,
            notes: 'Reserva criada ao concluir negociacao',
        };
        return this.createMovement(data, requesterId);
    }
    async releaseReservationForNegotiation(params, requesterId) {
        const data = {
            facilityId: params.stock.facilityId,
            tankId: params.stock.tankId ?? null,
            productId: params.stock.productId,
            movementType: storage_movement_entity_1.StorageMovementType.RESERVATION_RELEASE,
            direction: storage_movement_entity_1.StorageMovementDirection.IN,
            quantityLiters20c: params.stock.quantityLiters20c,
            lotCode: params.stock.lotCode ?? null,
            orderReferenceId: params.negotiationId,
            sourceDocumentType: 'negotiation',
            sourceDocumentId: params.negotiationId,
            notes: 'Liberacao de reserva por cancelamento/reabertura de negociacao',
        };
        return this.createMovement(data, requesterId);
    }
};
exports.StorageMovementsService = StorageMovementsService;
exports.StorageMovementsService = StorageMovementsService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, typeorm_1.InjectRepository)(storage_movement_entity_1.StorageMovement)),
    __param(3, (0, typeorm_1.InjectRepository)(storage_movement_document_entity_1.StorageMovementDocument)),
    __param(4, (0, typeorm_1.InjectRepository)(storage_balance_entity_1.StorageBalance)),
    __metadata("design:paramtypes", [access_service_1.StorageAccessService,
        nestjs_i18n_1.I18nService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], StorageMovementsService);
//# sourceMappingURL=movements.service.js.map