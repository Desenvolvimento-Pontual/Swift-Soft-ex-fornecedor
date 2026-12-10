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
exports.Customer = exports.CustomerKind = void 0;
const typeorm_1 = require("typeorm");
const customer_person_entity_1 = require("./customer-person.entity");
const customer_company_entity_1 = require("./customer-company.entity");
const customer_branch_entity_1 = require("./customer-branch.entity");
var CustomerKind;
(function (CustomerKind) {
    CustomerKind["PERSON"] = "PERSON";
    CustomerKind["COMPANY"] = "COMPANY";
})(CustomerKind || (exports.CustomerKind = CustomerKind = {}));
let Customer = class Customer {
};
exports.Customer = Customer;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Customer.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'kind',
        type: 'enum',
        enum: CustomerKind,
    }),
    __metadata("design:type", String)
], Customer.prototype, "kind", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'display_name', type: 'text' }),
    __metadata("design:type", String)
], Customer.prototype, "displayName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Customer.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Customer.prototype, "createdById", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_purchase_date', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Customer.prototype, "lastPurchaseDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_volume_last_90_days',
        type: 'numeric',
        precision: 15,
        scale: 2,
        nullable: true,
    }),
    __metadata("design:type", Number)
], Customer.prototype, "avgVolumeLast90Days", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_volume_prev_90_days',
        type: 'numeric',
        precision: 15,
        scale: 2,
        nullable: true,
    }),
    __metadata("design:type", Number)
], Customer.prototype, "avgVolumePrev90Days", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Customer.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Customer.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Customer.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => customer_person_entity_1.CustomerPerson, (person) => person.customer, {
        cascade: true,
    }),
    __metadata("design:type", customer_person_entity_1.CustomerPerson)
], Customer.prototype, "person", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => customer_company_entity_1.CustomerCompany, (company) => company.customer, {
        cascade: true,
    }),
    __metadata("design:type", customer_company_entity_1.CustomerCompany)
], Customer.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => customer_branch_entity_1.CustomerBranch, (branch) => branch.parent),
    __metadata("design:type", Array)
], Customer.prototype, "branches", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => customer_branch_entity_1.CustomerBranch, (branch) => branch.child),
    __metadata("design:type", Array)
], Customer.prototype, "parentBranches", void 0);
exports.Customer = Customer = __decorate([
    (0, typeorm_1.Entity)({ name: 'customer' })
], Customer);
//# sourceMappingURL=customer.entity.js.map