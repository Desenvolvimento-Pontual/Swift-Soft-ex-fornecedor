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
exports.Delivery = exports.LogisticDeliveryStatus = void 0;
const typeorm_1 = require("typeorm");
const fleet_truck_entity_1 = require("../../fleet/trucks/entities/fleet_truck.entity");
const logistic_driver_entity_1 = require("./logistic-driver.entity");
const order_delivery_entity_1 = require("./order-delivery.entity");
var LogisticDeliveryStatus;
(function (LogisticDeliveryStatus) {
    LogisticDeliveryStatus["PENDING"] = "PENDING";
    LogisticDeliveryStatus["IN_PROGRESS"] = "IN_PROGRESS";
    LogisticDeliveryStatus["COMPLETED"] = "COMPLETED";
})(LogisticDeliveryStatus || (exports.LogisticDeliveryStatus = LogisticDeliveryStatus = {}));
let Delivery = class Delivery {
};
exports.Delivery = Delivery;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Delivery.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'driver_id', type: 'uuid' }),
    __metadata("design:type", String)
], Delivery.prototype, "driverId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'truck_id', type: 'uuid' }),
    __metadata("design:type", String)
], Delivery.prototype, "truckId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'scheduled_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Delivery.prototype, "scheduledAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'started_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Delivery.prototype, "startedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'finished_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Delivery.prototype, "finishedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'status',
        type: 'enum',
        enum: LogisticDeliveryStatus,
        default: LogisticDeliveryStatus.PENDING,
    }),
    __metadata("design:type", String)
], Delivery.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => logistic_driver_entity_1.Driver, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'driver_id', referencedColumnName: 'id' }),
    __metadata("design:type", logistic_driver_entity_1.Driver)
], Delivery.prototype, "driver", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fleet_truck_entity_1.FleetTruck, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'truck_id', referencedColumnName: 'id' }),
    __metadata("design:type", fleet_truck_entity_1.FleetTruck)
], Delivery.prototype, "truck", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => order_delivery_entity_1.OrderDelivery, (orderDelivery) => orderDelivery.delivery),
    __metadata("design:type", Array)
], Delivery.prototype, "orders", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Delivery.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Delivery.prototype, "updatedAt", void 0);
exports.Delivery = Delivery = __decorate([
    (0, typeorm_1.Entity)({ name: 'logistic_delivery' })
], Delivery);
//# sourceMappingURL=logistic-delivery.entity.js.map