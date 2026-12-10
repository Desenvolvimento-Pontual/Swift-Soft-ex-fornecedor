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
exports.StorageMovementDirection = exports.StorageMovementType = exports.StorageMovement = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../administration/company/company.entity");
const product_entity_1 = require("../../../administration/products/product.entity");
const storage_facility_entity_1 = require("../facilities/storage-facility.entity");
const storage_tank_entity_1 = require("../tanks/storage-tank.entity");
let StorageMovement = class StorageMovement {
};
exports.StorageMovement = StorageMovement;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], StorageMovement.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageMovement.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'storage_facility_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageMovement.prototype, "facilityId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'storage_tank_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "tankId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'product_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageMovement.prototype, "productId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'movement_type', type: 'text' }),
    __metadata("design:type", String)
], StorageMovement.prototype, "movementType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'direction', type: 'text' }),
    __metadata("design:type", String)
], StorageMovement.prototype, "direction", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'quantity_liters_20c', type: 'numeric', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "quantityLiters20c", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'quantity_value', type: 'numeric', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "quantityValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'measurement_unit', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "measurementUnit", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'lot_code', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "lotCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_reference_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "orderReferenceId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'related_movement_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "relatedMovementId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'counterparty_facility_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "counterpartyFacilityId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'counterparty_tank_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "counterpartyTankId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'notes', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageMovement.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'occurred_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageMovement.prototype, "occurredAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageMovement.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageMovement.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], StorageMovement.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], StorageMovement.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => storage_facility_entity_1.StorageFacility, (facility) => facility.movements, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'storage_facility_id', referencedColumnName: 'id' }),
    __metadata("design:type", storage_facility_entity_1.StorageFacility)
], StorageMovement.prototype, "facility", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => storage_tank_entity_1.StorageTank, (tank) => tank.movements, {
        onDelete: 'SET NULL',
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'storage_tank_id', referencedColumnName: 'id' }),
    __metadata("design:type", storage_tank_entity_1.StorageTank)
], StorageMovement.prototype, "tank", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => StorageMovement, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'related_movement_id', referencedColumnName: 'id' }),
    __metadata("design:type", StorageMovement)
], StorageMovement.prototype, "relatedMovement", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => product_entity_1.Product, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'product_id', referencedColumnName: 'id' }),
    __metadata("design:type", product_entity_1.Product)
], StorageMovement.prototype, "product", void 0);
exports.StorageMovement = StorageMovement = __decorate([
    (0, typeorm_1.Entity)({ name: 'stock_movement' }),
    (0, typeorm_1.Check)('chk_stock_movement_quantity_positive', `"quantity_liters_20c" > 0`),
    (0, typeorm_1.Check)('chk_stock_movement_type', `"movement_type" IN ('receipt', 'issue', 'transfer_in', 'transfer_out', 'reservation', 'reservation_release', 'reconciliation_adjustment')`),
    (0, typeorm_1.Check)('chk_stock_movement_direction', `"direction" IN ('in', 'out')`)
], StorageMovement);
var StorageMovementType;
(function (StorageMovementType) {
    StorageMovementType["RECEIPT"] = "receipt";
    StorageMovementType["ISSUE"] = "issue";
    StorageMovementType["TRANSFER_IN"] = "transfer_in";
    StorageMovementType["TRANSFER_OUT"] = "transfer_out";
    StorageMovementType["RESERVATION"] = "reservation";
    StorageMovementType["RESERVATION_RELEASE"] = "reservation_release";
    StorageMovementType["RECONCILIATION_ADJUSTMENT"] = "reconciliation_adjustment";
})(StorageMovementType || (exports.StorageMovementType = StorageMovementType = {}));
var StorageMovementDirection;
(function (StorageMovementDirection) {
    StorageMovementDirection["IN"] = "in";
    StorageMovementDirection["OUT"] = "out";
})(StorageMovementDirection || (exports.StorageMovementDirection = StorageMovementDirection = {}));
//# sourceMappingURL=storage-movement.entity.js.map