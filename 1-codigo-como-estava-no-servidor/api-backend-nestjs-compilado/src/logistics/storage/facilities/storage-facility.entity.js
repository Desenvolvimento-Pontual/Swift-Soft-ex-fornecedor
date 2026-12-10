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
exports.StorageFacility = exports.StorageFacilityStatus = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../administration/company/company.entity");
const storage_tank_entity_1 = require("../tanks/storage-tank.entity");
const storage_movement_entity_1 = require("../movements/storage-movement.entity");
const storage_balance_entity_1 = require("../balances/storage-balance.entity");
var StorageFacilityStatus;
(function (StorageFacilityStatus) {
    StorageFacilityStatus["ACTIVE"] = "active";
    StorageFacilityStatus["INACTIVE"] = "inactive";
    StorageFacilityStatus["BLOCKED"] = "blocked";
})(StorageFacilityStatus || (exports.StorageFacilityStatus = StorageFacilityStatus = {}));
let StorageFacility = class StorageFacility {
};
exports.StorageFacility = StorageFacility;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], StorageFacility.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageFacility.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'code', type: 'text' }),
    __metadata("design:type", String)
], StorageFacility.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text' }),
    __metadata("design:type", String)
], StorageFacility.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'city', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageFacility.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'state', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageFacility.prototype, "state", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'status',
        type: 'text',
        default: StorageFacilityStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], StorageFacility.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'acceptable_variance_liters_20c',
        type: 'numeric',
        default: '0',
    }),
    __metadata("design:type", String)
], StorageFacility.prototype, "acceptableVarianceLiters20c", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageFacility.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageFacility.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], StorageFacility.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], StorageFacility.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => storage_tank_entity_1.StorageTank, (tank) => tank.facility),
    __metadata("design:type", Array)
], StorageFacility.prototype, "tanks", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => storage_movement_entity_1.StorageMovement, (movement) => movement.facility),
    __metadata("design:type", Array)
], StorageFacility.prototype, "movements", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => storage_balance_entity_1.StorageBalance, (balance) => balance.facility),
    __metadata("design:type", Array)
], StorageFacility.prototype, "balances", void 0);
exports.StorageFacility = StorageFacility = __decorate([
    (0, typeorm_1.Entity)({ name: 'storage_facility' }),
    (0, typeorm_1.Index)('uq_storage_facility_company_code', ['companyId', 'code'], {
        unique: true,
        where: '"deleted_at" IS NULL',
    }),
    (0, typeorm_1.Check)('chk_storage_facility_status', `"status" IN ('active', 'inactive', 'blocked')`)
], StorageFacility);
//# sourceMappingURL=storage-facility.entity.js.map