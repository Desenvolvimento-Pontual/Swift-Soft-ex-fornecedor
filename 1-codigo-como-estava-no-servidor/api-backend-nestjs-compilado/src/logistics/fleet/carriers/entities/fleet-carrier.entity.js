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
exports.FleetCarrier = exports.FleetCarrierStatus = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../../administration/company/company.entity");
const fleet_entity_1 = require("../../fleets/entities/fleet.entity");
var FleetCarrierStatus;
(function (FleetCarrierStatus) {
    FleetCarrierStatus["ACTIVE"] = "active";
    FleetCarrierStatus["INACTIVE"] = "inactive";
    FleetCarrierStatus["BLOCKED"] = "blocked";
})(FleetCarrierStatus || (exports.FleetCarrierStatus = FleetCarrierStatus = {}));
let FleetCarrier = class FleetCarrier {
};
exports.FleetCarrier = FleetCarrier;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'razao_social', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "razaoSocial", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cnpj', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "cnpj", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rntrc', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "rntrc", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'status',
        type: 'text',
        default: FleetCarrierStatus.ACTIVE,
        nullable: true,
    }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contract_start_date', type: 'date', nullable: true }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "contractStartDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contract_end_date', type: 'date', nullable: true }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "contractEndDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contact_info', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], FleetCarrier.prototype, "contactInfo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetCarrier.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetCarrier.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetCarrier.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], FleetCarrier.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], FleetCarrier.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => fleet_entity_1.Fleet, (fleet) => fleet.carrier),
    __metadata("design:type", Array)
], FleetCarrier.prototype, "fleets", void 0);
exports.FleetCarrier = FleetCarrier = __decorate([
    (0, typeorm_1.Entity)({ name: 'fleet_carrier' }),
    (0, typeorm_1.Check)('chk_fleet_carrier_status', `"status" IN ('active', 'inactive', 'blocked')`),
    (0, typeorm_1.Check)('chk_fleet_carrier_contract_range', `"contract_end_date" IS NULL OR "contract_start_date" IS NULL OR "contract_end_date" >= "contract_start_date"`),
    (0, typeorm_1.Index)('uq_fleet_carrier_company_cnpj_active', ['companyId', 'cnpj'], {
        unique: true,
        where: `"deleted_at" IS NULL`,
    }),
    (0, typeorm_1.Index)('uq_fleet_carrier_company_rntrc_active', ['companyId', 'rntrc'], {
        unique: true,
        where: `"deleted_at" IS NULL`,
    })
], FleetCarrier);
//# sourceMappingURL=fleet-carrier.entity.js.map