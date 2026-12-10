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
exports.Fleet = exports.FleetStatus = exports.FleetType = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../../administration/company/company.entity");
const fleet_carrier_entity_1 = require("../../carriers/entities/fleet-carrier.entity");
const fleet_truck_entity_1 = require("../../trucks/entities/fleet_truck.entity");
var FleetType;
(function (FleetType) {
    FleetType["OWN"] = "own";
    FleetType["THIRD_PARTY"] = "third_party";
})(FleetType || (exports.FleetType = FleetType = {}));
var FleetStatus;
(function (FleetStatus) {
    FleetStatus["DRAFT"] = "draft";
    FleetStatus["OPERATIONAL"] = "operational";
    FleetStatus["INACTIVE"] = "inactive";
    FleetStatus["BLOCKED"] = "blocked";
})(FleetStatus || (exports.FleetStatus = FleetStatus = {}));
let Fleet = class Fleet {
};
exports.Fleet = Fleet;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Fleet.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], Fleet.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Fleet.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'type', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Fleet.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'carrier_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Fleet.prototype, "carrierId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'status',
        type: 'text',
        default: FleetStatus.DRAFT,
        nullable: true,
    }),
    __metadata("design:type", String)
], Fleet.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Fleet.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Fleet.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Fleet.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Fleet.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], Fleet.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fleet_carrier_entity_1.FleetCarrier, (carrier) => carrier.fleets, {
        onDelete: 'RESTRICT',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'carrier_id', referencedColumnName: 'id' }),
    __metadata("design:type", fleet_carrier_entity_1.FleetCarrier)
], Fleet.prototype, "carrier", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => fleet_truck_entity_1.FleetTruck, (truck) => truck.fleet),
    __metadata("design:type", Array)
], Fleet.prototype, "trucks", void 0);
exports.Fleet = Fleet = __decorate([
    (0, typeorm_1.Entity)({ name: 'fleet' }),
    (0, typeorm_1.Check)('chk_fleet_type', `"type" IN ('own', 'third_party')`),
    (0, typeorm_1.Check)('chk_fleet_status', `"status" IN ('draft', 'operational', 'inactive', 'blocked')`),
    (0, typeorm_1.Check)('chk_fleet_type_carrier', `("type" = 'own' AND "carrier_id" IS NULL) OR ("type" = 'third_party' AND "carrier_id" IS NOT NULL)`),
    (0, typeorm_1.Index)('uq_fleet_company_name_active', ['companyId', 'name'], {
        unique: true,
        where: `"deleted_at" IS NULL`,
    })
], Fleet);
//# sourceMappingURL=fleet.entity.js.map