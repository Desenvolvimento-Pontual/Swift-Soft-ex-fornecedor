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
exports.CustomerBranch = void 0;
const typeorm_1 = require("typeorm");
const customer_entity_1 = require("./customer.entity");
let CustomerBranch = class CustomerBranch {
};
exports.CustomerBranch = CustomerBranch;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], CustomerBranch.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'parent_id', type: 'uuid' }),
    __metadata("design:type", String)
], CustomerBranch.prototype, "parentId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'child_id', type: 'uuid' }),
    __metadata("design:type", String)
], CustomerBranch.prototype, "childId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'note', type: 'text', nullable: true }),
    __metadata("design:type", String)
], CustomerBranch.prototype, "note", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'since', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CustomerBranch.prototype, "since", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'until', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CustomerBranch.prototype, "until", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CustomerBranch.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CustomerBranch.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], CustomerBranch.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_entity_1.Customer, (customer) => customer.branches),
    (0, typeorm_1.JoinColumn)({ name: 'parent_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_entity_1.Customer)
], CustomerBranch.prototype, "parent", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_entity_1.Customer, (customer) => customer.parentBranches),
    (0, typeorm_1.JoinColumn)({ name: 'child_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_entity_1.Customer)
], CustomerBranch.prototype, "child", void 0);
exports.CustomerBranch = CustomerBranch = __decorate([
    (0, typeorm_1.Entity)({ name: 'customer_branch' })
], CustomerBranch);
//# sourceMappingURL=customer-branch.entity.js.map