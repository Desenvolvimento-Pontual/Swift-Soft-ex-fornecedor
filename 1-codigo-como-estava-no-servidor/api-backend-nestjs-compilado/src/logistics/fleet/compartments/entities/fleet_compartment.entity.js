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
exports.FleetCompartment = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../../administration/company/company.entity");
const fleet_tank_entity_1 = require("../../tanks/entities/fleet-tank.entity");
let FleetCompartment = class FleetCompartment {
};
exports.FleetCompartment = FleetCompartment;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], FleetCompartment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fleet_tank_id', type: 'uuid' }),
    __metadata("design:type", String)
], FleetCompartment.prototype, "tankId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], FleetCompartment.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sequence', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], FleetCompartment.prototype, "sequence", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetCompartment.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'capacity_liters', type: 'numeric', nullable: true }),
    __metadata("design:type", String)
], FleetCompartment.prototype, "capacityLiters", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetCompartment.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetCompartment.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetCompartment.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], FleetCompartment.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fleet_tank_entity_1.FleetTank, (t) => t.compartments, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'fleet_tank_id', referencedColumnName: 'id' }),
    __metadata("design:type", fleet_tank_entity_1.FleetTank)
], FleetCompartment.prototype, "tank", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], FleetCompartment.prototype, "company", void 0);
exports.FleetCompartment = FleetCompartment = __decorate([
    (0, typeorm_1.Entity)({ name: 'fleet_compartment' })
], FleetCompartment);
//# sourceMappingURL=fleet_compartment.entity.js.map