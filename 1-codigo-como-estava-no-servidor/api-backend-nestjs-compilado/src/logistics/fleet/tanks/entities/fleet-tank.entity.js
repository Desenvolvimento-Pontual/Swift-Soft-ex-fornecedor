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
exports.FleetTankStatus = exports.FleetTank = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../../administration/company/company.entity");
const fleet_truck_entity_1 = require("../../trucks/entities/fleet_truck.entity");
const fleet_compartment_entity_1 = require("../../compartments/entities/fleet_compartment.entity");
let FleetTank = class FleetTank {
};
exports.FleetTank = FleetTank;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], FleetTank.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], FleetTank.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'truck_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], FleetTank.prototype, "truckId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTank.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'identifier', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTank.prototype, "identifier", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'capacity_liters', type: 'numeric', nullable: true }),
    __metadata("design:type", String)
], FleetTank.prototype, "capacityLiters", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTank.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTank.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status_reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTank.prototype, "statusReason", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetTank.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetTank.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], FleetTank.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], FleetTank.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fleet_truck_entity_1.FleetTruck, (t) => t.tanks, {
        onDelete: 'CASCADE',
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'truck_id', referencedColumnName: 'id' }),
    __metadata("design:type", fleet_truck_entity_1.FleetTruck)
], FleetTank.prototype, "truck", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => fleet_compartment_entity_1.FleetCompartment, (c) => c.tank),
    __metadata("design:type", Array)
], FleetTank.prototype, "compartments", void 0);
exports.FleetTank = FleetTank = __decorate([
    (0, typeorm_1.Entity)({ name: 'fleet_tank' }),
    (0, typeorm_1.Check)('chk_fleet_tank_status', `"status" IS NULL OR "status" IN ('active', 'inactive', 'maintenance', 'blocked')`)
], FleetTank);
var FleetTankStatus;
(function (FleetTankStatus) {
    FleetTankStatus["ACTIVE"] = "active";
    FleetTankStatus["INACTIVE"] = "inactive";
    FleetTankStatus["MAINTENANCE"] = "maintenance";
    FleetTankStatus["BLOCKED"] = "blocked";
})(FleetTankStatus || (exports.FleetTankStatus = FleetTankStatus = {}));
//# sourceMappingURL=fleet-tank.entity.js.map