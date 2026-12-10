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
exports.StorageBalance = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../administration/company/company.entity");
const product_entity_1 = require("../../../administration/products/product.entity");
const storage_facility_entity_1 = require("../facilities/storage-facility.entity");
const storage_tank_entity_1 = require("../tanks/storage-tank.entity");
let StorageBalance = class StorageBalance {
};
exports.StorageBalance = StorageBalance;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'storage_facility_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "facilityId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'storage_tank_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], StorageBalance.prototype, "tankId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "productId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'lot_code', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageBalance.prototype, "lotCode", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'system_liters_20c',
        type: 'numeric',
        default: '0',
        nullable: true,
    }),
    __metadata("design:type", String)
], StorageBalance.prototype, "systemLiters20c", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'system_quantity', type: 'numeric', default: '0' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "systemQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'physical_liters_20c',
        type: 'numeric',
        default: '0',
        nullable: true,
    }),
    __metadata("design:type", String)
], StorageBalance.prototype, "physicalLiters20c", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'physical_quantity', type: 'numeric', default: '0' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "physicalQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'reserved_liters_20c',
        type: 'numeric',
        default: '0',
        nullable: true,
    }),
    __metadata("design:type", String)
], StorageBalance.prototype, "reservedLiters20c", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reserved_quantity', type: 'numeric', default: '0' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "reservedQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'available_liters_20c',
        type: 'numeric',
        default: '0',
        nullable: true,
    }),
    __metadata("design:type", String)
], StorageBalance.prototype, "availableLiters20c", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'available_quantity', type: 'numeric', default: '0' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "availableQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'variance_liters_20c',
        type: 'numeric',
        default: '0',
        nullable: true,
    }),
    __metadata("design:type", String)
], StorageBalance.prototype, "varianceLiters20c", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'variance_quantity', type: 'numeric', default: '0' }),
    __metadata("design:type", String)
], StorageBalance.prototype, "varianceQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'measurement_unit', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageBalance.prototype, "measurementUnit", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'acceptable_variance_liters_20c',
        type: 'numeric',
        default: '0',
    }),
    __metadata("design:type", String)
], StorageBalance.prototype, "acceptableVarianceLiters20c", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_reconciled_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], StorageBalance.prototype, "lastReconciledAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageBalance.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageBalance.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], StorageBalance.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], StorageBalance.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => storage_facility_entity_1.StorageFacility, (facility) => facility.balances, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'storage_facility_id', referencedColumnName: 'id' }),
    __metadata("design:type", storage_facility_entity_1.StorageFacility)
], StorageBalance.prototype, "facility", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => storage_tank_entity_1.StorageTank, (tank) => tank.balances, {
        onDelete: 'SET NULL',
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'storage_tank_id', referencedColumnName: 'id' }),
    __metadata("design:type", storage_tank_entity_1.StorageTank)
], StorageBalance.prototype, "tank", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.Product, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'product_id', referencedColumnName: 'id' }),
    __metadata("design:type", product_entity_1.Product)
], StorageBalance.prototype, "product", void 0);
exports.StorageBalance = StorageBalance = __decorate([
    (0, typeorm_1.Entity)({ name: 'stock_balance' }),
    (0, typeorm_1.Index)('uq_stock_balance_scope', ['companyId', 'facilityId', 'tankId', 'productId', 'lotCode'], { unique: true, where: '"deleted_at" IS NULL' }),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_1', `"system_liters_20c" >= 0`),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_2', `"physical_liters_20c" >= 0`),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_3', `"reserved_liters_20c" >= 0`),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_4', `"available_liters_20c" >= 0`),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_6', `"system_quantity" >= 0`),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_7', `"physical_quantity" >= 0`),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_8', `"reserved_quantity" >= 0`),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_9', `"available_quantity" >= 0`),
    (0, typeorm_1.Check)('chk_stock_balance_nonnegative_5', `"acceptable_variance_liters_20c" >= 0`)
], StorageBalance);
//# sourceMappingURL=storage-balance.entity.js.map