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
exports.CustomerPerson = void 0;
const typeorm_1 = require("typeorm");
const customer_entity_1 = require("./customer.entity");
const address_entity_1 = require("./address.entity");
const company_person_link_entity_1 = require("./company-person-link.entity");
let CustomerPerson = class CustomerPerson {
};
exports.CustomerPerson = CustomerPerson;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], CustomerPerson.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'customer_id', type: 'uuid' }),
    __metadata("design:type", String)
], CustomerPerson.prototype, "customerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'full_name', type: 'text' }),
    __metadata("design:type", String)
], CustomerPerson.prototype, "fullName", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'cpf',
        type: 'char',
        length: 11,
        unique: true,
    }),
    __metadata("design:type", String)
], CustomerPerson.prototype, "cpf", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rg', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerPerson.prototype, "rg", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'birth_date', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CustomerPerson.prototype, "birthDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerPerson.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'phone', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerPerson.prototype, "phone", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CustomerPerson.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CustomerPerson.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CustomerPerson.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => customer_entity_1.Customer, (customer) => customer.person),
    (0, typeorm_1.JoinColumn)({ name: 'customer_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_entity_1.Customer)
], CustomerPerson.prototype, "customer", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => address_entity_1.Address, (address) => address.person),
    __metadata("design:type", Array)
], CustomerPerson.prototype, "addresses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => company_person_link_entity_1.CompanyPersonLink, (link) => link.person),
    __metadata("design:type", Array)
], CustomerPerson.prototype, "companyLinks", void 0);
exports.CustomerPerson = CustomerPerson = __decorate([
    (0, typeorm_1.Entity)({ name: 'customer_person' })
], CustomerPerson);
//# sourceMappingURL=customer-person.entity.js.map