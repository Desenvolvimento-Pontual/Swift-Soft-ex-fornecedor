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
exports.StorageTank = exports.StorageTankStatus = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../administration/company/company.entity");
const product_entity_1 = require("../../../administration/products/product.entity");
const storage_facility_entity_1 = require("../facilities/storage-facility.entity");
const storage_movement_entity_1 = require("../movements/storage-movement.entity");
const storage_balance_entity_1 = require("../balances/storage-balance.entity");
var StorageTankStatus;
(function (StorageTankStatus) {
    StorageTankStatus["ACTIVE"] = "active";
    StorageTankStatus["INACTIVE"] = "inactive";
    StorageTankStatus["MAINTENANCE"] = "maintenance";
    StorageTankStatus["BLOCKED"] = "blocked";
})(StorageTankStatus || (exports.StorageTankStatus = StorageTankStatus = {}));
let StorageTank = class StorageTank {
};
exports.StorageTank = StorageTank;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], StorageTank.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageTank.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'storage_facility_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageTank.prototype, "facilityId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'default_product_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], StorageTank.prototype, "defaultProductId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'code', type: 'text' }),
    __metadata("design:type", String)
], StorageTank.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text' }),
    __metadata("design:type", String)
], StorageTank.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'capacity_liters_20c', type: 'numeric' }),
    __metadata("design:type", String)
], StorageTank.prototype, "capacityLiters20c", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status', type: 'text', default: StorageTankStatus.ACTIVE }),
    __metadata("design:type", String)
], StorageTank.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'allows_multi_lot', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], StorageTank.prototype, "allowsMultiLot", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageTank.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageTank.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageTank.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], StorageTank.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], StorageTank.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => storage_facility_entity_1.StorageFacility, (facility) => facility.tanks, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'storage_facility_id', referencedColumnName: 'id' }),
    __metadata("design:type", storage_facility_entity_1.StorageFacility)
], StorageTank.prototype, "facility", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.Product, { onDelete: 'RESTRICT', nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'default_product_id', referencedColumnName: 'id' }),
    __metadata("design:type", product_entity_1.Product)
], StorageTank.prototype, "defaultProduct", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => storage_movement_entity_1.StorageMovement, (movement) => movement.tank),
    __metadata("design:type", Array)
], StorageTank.prototype, "movements", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => storage_balance_entity_1.StorageBalance, (balance) => balance.tank),
    __metadata("design:type", Array)
], StorageTank.prototype, "balances", void 0);
exports.StorageTank = StorageTank = __decorate([
    (0, typeorm_1.Entity)({ name: 'storage_tank' }),
    (0, typeorm_1.Index)('uq_storage_tank_facility_code', ['facilityId', 'code'], {
        unique: true,
        where: '"deleted_at" IS NULL',
    }),
    (0, typeorm_1.Check)('chk_storage_tank_capacity', `"capacity_liters_20c" > 0`),
    (0, typeorm_1.Check)('chk_storage_tank_status', `"status" IN ('active', 'inactive', 'maintenance', 'blocked')`)
], StorageTank);
//# sourceMappingURL=storage-tank.entity.js.map