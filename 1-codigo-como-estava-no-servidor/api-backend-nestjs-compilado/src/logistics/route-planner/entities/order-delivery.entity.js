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
exports.OrderDelivery = void 0;
const typeorm_1 = require("typeorm");
const order_entity_1 = require("../../orders/entities/order.entity");
const logistic_delivery_entity_1 = require("./logistic-delivery.entity");
let OrderDelivery = class OrderDelivery {
};
exports.OrderDelivery = OrderDelivery;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], OrderDelivery.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_id', type: 'uuid' }),
    __metadata("design:type", String)
], OrderDelivery.prototype, "orderId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'delivery_id', type: 'uuid' }),
    __metadata("design:type", String)
], OrderDelivery.prototype, "deliveryId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_position', type: 'int' }),
    __metadata("design:type", Number)
], OrderDelivery.prototype, "orderPosition", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'started_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], OrderDelivery.prototype, "startedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => order_entity_1.Order, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'order_id', referencedColumnName: 'id' }),
    __metadata("design:type", order_entity_1.Order)
], OrderDelivery.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => logistic_delivery_entity_1.Delivery, (delivery) => delivery.orders, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'delivery_id', referencedColumnName: 'id' }),
    __metadata("design:type", logistic_delivery_entity_1.Delivery)
], OrderDelivery.prototype, "delivery", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], OrderDelivery.prototype, "createdAt", void 0);
exports.OrderDelivery = OrderDelivery = __decorate([
    (0, typeorm_1.Entity)({ name: 'logistic_order_delivery' }),
    (0, typeorm_1.Unique)('uq_logistic_order_delivery_order', ['orderId']),
    (0, typeorm_1.Unique)('uq_logistic_order_delivery_position', ['deliveryId', 'orderPosition'])
], OrderDelivery);
//# sourceMappingURL=order-delivery.entity.js.map