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
exports.CustomerCompany = exports.AddressType = void 0;
const typeorm_1 = require("typeorm");
const customer_entity_1 = require("./customer.entity");
const address_entity_1 = require("./address.entity");
const company_person_link_entity_1 = require("./company-person-link.entity");
var AddressType;
(function (AddressType) {
    AddressType["ALTERNATIVE"] = "A";
    AddressType["PERSONAL"] = "P";
    AddressType["COMMERCIAL"] = "C";
    AddressType["DELIVERY"] = "E";
})(AddressType || (exports.AddressType = AddressType = {}));
let CustomerCompany = class CustomerCompany {
};
exports.CustomerCompany = CustomerCompany;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'customer_id', type: 'uuid' }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "customerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'legal_name', type: 'text' }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "legalName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'trade_name', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "tradeName", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'cnpj',
        type: 'char',
        length: 14,
        unique: true,
    }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "cnpj", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'state_registration', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "stateRegistration", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'municipal_registration', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "municipalRegistration", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'phone', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "phone", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'opening_date', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CustomerCompany.prototype, "openingDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'legal_nature', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "legalNature", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'size', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "size", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'main_activity', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerCompany.prototype, "mainActivity", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'secondary_activities',
        type: 'text',
        array: true,
        nullable: true,
    }),
    __metadata("design:type", Array)
], CustomerCompany.prototype, "secondaryActivities", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CustomerCompany.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CustomerCompany.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CustomerCompany.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => customer_entity_1.Customer, (customer) => customer.company),
    (0, typeorm_1.JoinColumn)({ name: 'customer_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_entity_1.Customer)
], CustomerCompany.prototype, "customer", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => address_entity_1.Address, (address) => address.company),
    __metadata("design:type", Array)
], CustomerCompany.prototype, "addresses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => company_person_link_entity_1.CompanyPersonLink, (link) => link.company),
    __metadata("design:type", Array)
], CustomerCompany.prototype, "links", void 0);
exports.CustomerCompany = CustomerCompany = __decorate([
    (0, typeorm_1.Entity)({ name: 'customer_company' })
], CustomerCompany);
//# sourceMappingURL=customer-company.entity.js.map