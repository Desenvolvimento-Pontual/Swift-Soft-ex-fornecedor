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
exports.CompanyPersonLink = void 0;
const typeorm_1 = require("typeorm");
const customer_company_entity_1 = require("./customer-company.entity");
const customer_person_entity_1 = require("./customer-person.entity");
let CompanyPersonLink = class CompanyPersonLink {
};
exports.CompanyPersonLink = CompanyPersonLink;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], CompanyPersonLink.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], CompanyPersonLink.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'person_id', type: 'uuid' }),
    __metadata("design:type", String)
], CompanyPersonLink.prototype, "personId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'role', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CompanyPersonLink.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_primary', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], CompanyPersonLink.prototype, "isPrimary", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_legal_representative', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], CompanyPersonLink.prototype, "isLegalRepresentative", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'started_on', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CompanyPersonLink.prototype, "startedOn", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ended_on', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CompanyPersonLink.prototype, "endedOn", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CompanyPersonLink.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CompanyPersonLink.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CompanyPersonLink.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_company_entity_1.CustomerCompany, (company) => company.links),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_company_entity_1.CustomerCompany)
], CompanyPersonLink.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_person_entity_1.CustomerPerson, (person) => person.companyLinks),
    (0, typeorm_1.JoinColumn)({ name: 'person_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_person_entity_1.CustomerPerson)
], CompanyPersonLink.prototype, "person", void 0);
exports.CompanyPersonLink = CompanyPersonLink = __decorate([
    (0, typeorm_1.Entity)({ name: 'company_person_link' })
], CompanyPersonLink);
//# sourceMappingURL=company-person-link.entity.js.map