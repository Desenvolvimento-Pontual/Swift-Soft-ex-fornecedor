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
exports.FleetTire = exports.FleetTireStatus = exports.FleetTireDualPosition = exports.FleetTireAssemblyType = exports.FleetTireSide = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../../administration/company/company.entity");
const fleet_truck_entity_1 = require("../../trucks/entities/fleet_truck.entity");
var FleetTireSide;
(function (FleetTireSide) {
    FleetTireSide["LEFT"] = "left";
    FleetTireSide["RIGHT"] = "right";
})(FleetTireSide || (exports.FleetTireSide = FleetTireSide = {}));
var FleetTireAssemblyType;
(function (FleetTireAssemblyType) {
    FleetTireAssemblyType["SINGLE"] = "single";
    FleetTireAssemblyType["DUAL"] = "dual";
})(FleetTireAssemblyType || (exports.FleetTireAssemblyType = FleetTireAssemblyType = {}));
var FleetTireDualPosition;
(function (FleetTireDualPosition) {
    FleetTireDualPosition["INNER"] = "inner";
    FleetTireDualPosition["OUTER"] = "outer";
})(FleetTireDualPosition || (exports.FleetTireDualPosition = FleetTireDualPosition = {}));
var FleetTireStatus;
(function (FleetTireStatus) {
    FleetTireStatus["INSTALLED"] = "installed";
    FleetTireStatus["STOCK"] = "stock";
    FleetTireStatus["MAINTENANCE"] = "maintenance";
    FleetTireStatus["INACTIVE"] = "inactive";
    FleetTireStatus["DAMAGED"] = "damaged";
    FleetTireStatus["DISCARDED"] = "discarded";
})(FleetTireStatus || (exports.FleetTireStatus = FleetTireStatus = {}));
let FleetTire = class FleetTire {
};
exports.FleetTire = FleetTire;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], FleetTire.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], FleetTire.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'truck_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "truckId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'axle_number', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], FleetTire.prototype, "axleNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'side', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "side", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assembly_type', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "assemblyType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'dual_position', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "dualPosition", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'brand', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "brand", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'model', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "model", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'size', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "size", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'serial_number', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "serialNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'code', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status_reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "statusReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTire.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetTire.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetTire.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], FleetTire.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], FleetTire.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fleet_truck_entity_1.FleetTruck, (truck) => truck.tires, {
        onDelete: 'CASCADE',
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'truck_id', referencedColumnName: 'id' }),
    __metadata("design:type", fleet_truck_entity_1.FleetTruck)
], FleetTire.prototype, "truck", void 0);
exports.FleetTire = FleetTire = __decorate([
    (0, typeorm_1.Entity)({ name: 'fleet_tire' })
], FleetTire);
//# sourceMappingURL=fleet-tire.entity.js.map