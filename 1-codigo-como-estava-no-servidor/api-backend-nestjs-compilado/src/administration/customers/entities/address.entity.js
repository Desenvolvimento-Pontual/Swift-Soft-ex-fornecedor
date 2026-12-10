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
exports.Address = void 0;
const typeorm_1 = require("typeorm");
const customer_person_entity_1 = require("./customer-person.entity");
const customer_company_entity_1 = require("./customer-company.entity");
const customer_company_entity_2 = require("./customer-company.entity");
let Address = class Address {
};
exports.Address = Address;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Address.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'address_type',
        type: 'enum',
        enum: customer_company_entity_2.AddressType,
    }),
    __metadata("design:type", String)
], Address.prototype, "addressType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'label', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Address.prototype, "label", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_primary', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Address.prototype, "isPrimary", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'street', type: 'text' }),
    __metadata("design:type", String)
], Address.prototype, "street", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'number', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Address.prototype, "number", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'complement', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Address.prototype, "complement", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'district', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Address.prototype, "district", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'city', type: 'text' }),
    __metadata("design:type", String)
], Address.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'state', type: 'text' }),
    __metadata("design:type", String)
], Address.prototype, "state", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'postal_code', type: 'text' }),
    __metadata("design:type", String)
], Address.prototype, "postalCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'country', type: 'text', default: 'Brasil' }),
    __metadata("design:type", String)
], Address.prototype, "country", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reference', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Address.prototype, "reference", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'person_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Address.prototype, "personId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Address.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Address.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Address.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Address.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_person_entity_1.CustomerPerson, (person) => person.addresses, {
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'person_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_person_entity_1.CustomerPerson)
], Address.prototype, "person", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_company_entity_1.CustomerCompany, (company) => company.addresses, {
        nullable: true,
    }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_company_entity_1.CustomerCompany)
], Address.prototype, "company", void 0);
exports.Address = Address = __decorate([
    (0, typeorm_1.Entity)({ name: 'address' })
], Address);
//# sourceMappingURL=address.entity.js.map