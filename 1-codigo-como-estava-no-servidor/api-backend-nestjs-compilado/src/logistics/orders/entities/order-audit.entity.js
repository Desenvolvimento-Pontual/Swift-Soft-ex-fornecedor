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
exports.OrderAudit = void 0;
const typeorm_1 = require("typeorm");
const order_entity_1 = require("./order.entity");
let OrderAudit = class OrderAudit {
};
exports.OrderAudit = OrderAudit;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], OrderAudit.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text' }),
    __metadata("design:type", String)
], OrderAudit.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'object', type: 'jsonb' }),
    __metadata("design:type", Object)
], OrderAudit.prototype, "object", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], OrderAudit.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], OrderAudit.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], OrderAudit.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'logistic_order_id', type: 'uuid' }),
    __metadata("design:type", String)
], OrderAudit.prototype, "logisticOrderId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => order_entity_1.Order),
    (0, typeorm_1.JoinColumn)({ name: 'logistic_order_id', referencedColumnName: 'id' }),
    __metadata("design:type", order_entity_1.Order)
], OrderAudit.prototype, "order", void 0);
exports.OrderAudit = OrderAudit = __decorate([
    (0, typeorm_1.Entity)({ name: 'logistic_order_audit' })
], OrderAudit);
//# sourceMappingURL=order-audit.entity.js.map