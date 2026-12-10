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
exports.Negotiation = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
const customer_entity_1 = require("../customers/entities/customer.entity");
const stage_entity_1 = require("../stages/stage.entity");
let Negotiation = class Negotiation {
};
exports.Negotiation = Negotiation;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Negotiation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status', type: 'text', default: 'concluded' }),
    __metadata("design:type", String)
], Negotiation.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'customer_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Negotiation.prototype, "customerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'stage_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Negotiation.prototype, "stageId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by_id', type: 'uuid' }),
    __metadata("design:type", String)
], Negotiation.prototype, "createdById", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'payload', type: 'jsonb' }),
    __metadata("design:type", Object)
], Negotiation.prototype, "payload", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (u) => u.id, { onDelete: 'SET NULL' }),
    __metadata("design:type", user_entity_1.User)
], Negotiation.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_entity_1.Customer, (c) => c.id, { onDelete: 'SET NULL' }),
    __metadata("design:type", customer_entity_1.Customer)
], Negotiation.prototype, "customer", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => stage_entity_1.Stage, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'stage_id', referencedColumnName: 'id' }),
    __metadata("design:type", stage_entity_1.Stage)
], Negotiation.prototype, "stage", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Negotiation.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Negotiation.prototype, "updatedAt", void 0);
exports.Negotiation = Negotiation = __decorate([
    (0, typeorm_1.Entity)({ name: 'negotiation' })
], Negotiation);
//# sourceMappingURL=negotiation.entity.js.map