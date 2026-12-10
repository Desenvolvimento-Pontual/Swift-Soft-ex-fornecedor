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
exports.FleetTruckStatus = exports.FleetTruck = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../../administration/company/company.entity");
const user_entity_1 = require("../../../../administration/users/user.entity");
const fleet_truck_documents_entity_1 = require("../truck-documents/entities/fleet-truck-documents.entity");
const fleet_tank_entity_1 = require("../../tanks/entities/fleet-tank.entity");
const fleet_tire_entity_1 = require("../../tire/entities/fleet-tire.entity");
const fleet_entity_1 = require("../../fleets/entities/fleet.entity");
let FleetTruck = class FleetTruck {
};
exports.FleetTruck = FleetTruck;
FleetTruck.statuses = [
    'active',
    'inactive',
    'maintenance',
    'blocked',
];
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], FleetTruck.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], FleetTruck.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fleet_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], FleetTruck.prototype, "fleetId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'driver_user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], FleetTruck.prototype, "driverUserId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruck.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'plate', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruck.prototype, "plate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruck.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruck.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status_reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruck.prototype, "statusReason", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetTruck.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetTruck.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], FleetTruck.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], FleetTruck.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fleet_entity_1.Fleet, (fleet) => fleet.trucks, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'fleet_id', referencedColumnName: 'id' }),
    __metadata("design:type", fleet_entity_1.Fleet)
], FleetTruck.prototype, "fleet", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'driver_user_id', referencedColumnName: 'id' }),
    __metadata("design:type", user_entity_1.User)
], FleetTruck.prototype, "driver", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => fleet_tank_entity_1.FleetTank, (t) => t.truck),
    __metadata("design:type", Array)
], FleetTruck.prototype, "tanks", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => fleet_tire_entity_1.FleetTire, (t) => t.truck),
    __metadata("design:type", Array)
], FleetTruck.prototype, "tires", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => fleet_truck_documents_entity_1.FleetTruckDocuments, (d) => d.truck),
    __metadata("design:type", Array)
], FleetTruck.prototype, "documents", void 0);
exports.FleetTruck = FleetTruck = __decorate([
    (0, typeorm_1.Entity)({ name: 'fleet_truck' }),
    (0, typeorm_1.Check)('chk_fleet_truck_status', `"status" IS NULL OR "status" IN ('active', 'inactive', 'maintenance', 'blocked')`)
], FleetTruck);
var FleetTruckStatus;
(function (FleetTruckStatus) {
    FleetTruckStatus["ACTIVE"] = "active";
    FleetTruckStatus["INACTIVE"] = "inactive";
    FleetTruckStatus["MAINTENANCE"] = "maintenance";
    FleetTruckStatus["BLOCKED"] = "blocked";
})(FleetTruckStatus || (exports.FleetTruckStatus = FleetTruckStatus = {}));
//# sourceMappingURL=fleet_truck.entity.js.map