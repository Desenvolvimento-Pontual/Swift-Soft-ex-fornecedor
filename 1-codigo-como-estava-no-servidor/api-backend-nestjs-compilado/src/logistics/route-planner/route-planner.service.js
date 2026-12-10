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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoutePlannerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const fleet_truck_entity_1 = require("../fleet/trucks/entities/fleet_truck.entity");
const order_entity_1 = require("../orders/entities/order.entity");
const logistic_delivery_entity_1 = require("./entities/logistic-delivery.entity");
const logistic_driver_entity_1 = require("./entities/logistic-driver.entity");
const order_delivery_entity_1 = require("./entities/order-delivery.entity");
let RoutePlannerService = class RoutePlannerService {
    constructor(deliveryRepo, orderDeliveryRepo, driverRepo, truckRepo, orderRepo) {
        this.deliveryRepo = deliveryRepo;
        this.orderDeliveryRepo = orderDeliveryRepo;
        this.driverRepo = driverRepo;
        this.truckRepo = truckRepo;
        this.orderRepo = orderRepo;
    }
    async listDeliveries(query) {
        const page = Math.max(1, Number(query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
        const skip = (page - 1) * limit;
        const qb = this.deliveryRepo
            .createQueryBuilder('d')
            .leftJoinAndSelect('d.driver', 'driver')
            .leftJoinAndSelect('driver.user', 'driverUser')
            .leftJoinAndSelect('d.truck', 'truck')
            .leftJoinAndSelect('d.orders', 'orderDelivery')
            .leftJoinAndSelect('orderDelivery.order', 'order')
            .leftJoinAndSelect('order.negotiation', 'negotiation')
            .leftJoinAndSelect('negotiation.customer', 'customer')
            .orderBy('d.scheduledAt', 'ASC')
            .addOrderBy('orderDelivery.orderPosition', 'ASC')
            .skip(skip)
            .take(limit);
        const statuses = query.status;
        if (statuses?.length) {
            qb.andWhere('d.status IN (:...statuses)', { statuses });
        }
        if (query.driverId) {
            qb.andWhere('d.driverId = :driverId', {
                driverId: query.driverId,
            });
        }
        if (query.truckId) {
            qb.andWhere('d.truckId = :truckId', { truckId: query.truckId });
        }
        if (query.scheduledAt) {
            const start = new Date(query.scheduledAt);
            if (!Number.isNaN(start.getTime())) {
                start.setHours(0, 0, 0, 0);
                const end = new Date(start);
                end.setDate(end.getDate() + 1);
                qb.andWhere('d.scheduledAt >= :start AND d.scheduledAt < :end', {
                    start,
                    end,
                });
            }
        }
        const [data, total] = await qb.getManyAndCount();
        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNext: page * limit < total,
                hasPrev: page > 1,
            },
        };
    }
    async createRoutePlannerOrders(body) {
        const payload = body;
        let delivery = null;
        if (payload.deliveryId) {
            delivery = await this.deliveryRepo.findOne({
                where: { id: payload.deliveryId },
            });
            if (!delivery)
                throw new common_1.NotFoundException('Entrega não encontrada.');
        }
        else {
            const driver = await this.driverRepo.findOne({
                where: { id: payload.driverId },
            });
            if (!driver)
                throw new common_1.NotFoundException('Motorista não encontrado.');
            const truck = await this.truckRepo.findOne({
                where: { id: payload.truckId },
            });
            if (!truck)
                throw new common_1.NotFoundException('Caminhão não encontrado.');
            delivery = await this.deliveryRepo.save(this.deliveryRepo.create({
                driverId: payload.driverId,
                truckId: payload.truckId,
                scheduledAt: payload.scheduledAt,
                status: logistic_delivery_entity_1.LogisticDeliveryStatus.PENDING,
                startedAt: null,
                finishedAt: null,
            }));
        }
        for (const item of payload.orders) {
            const order = await this.orderRepo.findOne({
                where: { id: item.orderId },
            });
            if (!order) {
                throw new common_1.NotFoundException(`Pedido ${item.orderId} não encontrado.`);
            }
            const existing = await this.orderDeliveryRepo.findOne({
                where: { orderId: item.orderId },
            });
            if (existing && existing.deliveryId !== delivery.id) {
                throw new common_1.BadRequestException(`Pedido ${item.orderId} já está associado a outra rota.`);
            }
            await this.orderDeliveryRepo.save(this.orderDeliveryRepo.create({
                orderId: item.orderId,
                deliveryId: delivery.id,
                orderPosition: item.orderPosition,
                startedAt: null,
            }));
            if (order.status === order_entity_1.OrderStatus.PENDING) {
                order.status = order_entity_1.OrderStatus.PLANEJADA;
                await this.orderRepo.save(order);
            }
        }
        await this.recalculateTruckOperationalStatus(delivery.truckId);
        return this.findDelivery(delivery.id);
    }
    async startTrip(deliveryId, requesterUserId) {
        const delivery = await this.deliveryRepo.findOne({
            where: { id: deliveryId },
            relations: ['driver'],
        });
        if (!delivery)
            throw new common_1.NotFoundException('Entrega não encontrada.');
        const driver = await this.driverRepo.findOne({
            where: { id: delivery.driverId },
        });
        if (!driver || driver.userId !== requesterUserId) {
            throw new common_1.BadRequestException('Somente o motorista da entrega pode iniciar a viagem.');
        }
        delivery.status = logistic_delivery_entity_1.LogisticDeliveryStatus.IN_PROGRESS;
        delivery.startedAt = new Date();
        await this.deliveryRepo.save(delivery);
        const relations = await this.orderDeliveryRepo.find({
            where: { deliveryId },
            relations: ['order'],
        });
        for (const rel of relations) {
            if (!rel.startedAt)
                rel.startedAt = new Date();
            if (rel.order) {
                rel.order.status = order_entity_1.OrderStatus.EM_ROTA;
                await this.orderRepo.save(rel.order);
            }
            await this.orderDeliveryRepo.save(rel);
        }
        await this.recalculateTruckOperationalStatus(delivery.truckId);
        return this.findDelivery(deliveryId);
    }
    async finishTrip(deliveryId, requesterUserId) {
        const delivery = await this.deliveryRepo.findOne({
            where: { id: deliveryId },
        });
        if (!delivery)
            throw new common_1.NotFoundException('Entrega não encontrada.');
        const driver = await this.driverRepo.findOne({
            where: { id: delivery.driverId },
        });
        if (!driver || driver.userId !== requesterUserId) {
            throw new common_1.BadRequestException('Somente o motorista da entrega pode finalizar a viagem.');
        }
        delivery.status = logistic_delivery_entity_1.LogisticDeliveryStatus.COMPLETED;
        delivery.finishedAt = new Date();
        await this.deliveryRepo.save(delivery);
        const relations = await this.orderDeliveryRepo.find({
            where: { deliveryId },
            relations: ['order'],
        });
        for (const rel of relations) {
            if (rel.order) {
                rel.order.status = order_entity_1.OrderStatus.CONCLUIDA;
                await this.orderRepo.save(rel.order);
            }
        }
        await this.recalculateTruckOperationalStatus(delivery.truckId);
        return this.findDelivery(deliveryId);
    }
    async findDelivery(id) {
        const delivery = await this.deliveryRepo.findOne({
            where: { id },
            relations: [
                'driver',
                'driver.user',
                'truck',
                'orders',
                'orders.order',
                'orders.order.negotiation',
                'orders.order.negotiation.customer',
            ],
        });
        if (!delivery)
            throw new common_1.NotFoundException('Entrega não encontrada.');
        return delivery;
    }
    async recalculateTruckOperationalStatus(truckId) {
        const truck = await this.truckRepo.findOne({ where: { id: truckId } });
        if (!truck)
            return;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const hasInProgress = await this.deliveryRepo
            .createQueryBuilder('d')
            .where('d.truckId = :truckId', { truckId })
            .andWhere('d.scheduledAt >= :today AND d.scheduledAt < :tomorrow', {
            today,
            tomorrow,
        })
            .andWhere('d.status = :status', {
            status: logistic_delivery_entity_1.LogisticDeliveryStatus.IN_PROGRESS,
        })
            .getExists();
        const hasPlanned = await this.deliveryRepo
            .createQueryBuilder('d')
            .where('d.truckId = :truckId', { truckId })
            .andWhere('d.scheduledAt >= :today AND d.scheduledAt < :tomorrow', {
            today,
            tomorrow,
        })
            .andWhere('(d.status = :pending OR d.status IS NULL)', {
            pending: logistic_delivery_entity_1.LogisticDeliveryStatus.PENDING,
        })
            .getExists();
        if (hasInProgress) {
            truck.statusReason = 'Em rota';
        }
        else if (hasPlanned) {
            truck.statusReason = 'Rota planejada';
        }
        else {
            truck.statusReason = 'Disponível';
        }
        await this.truckRepo.save(truck);
    }
};
exports.RoutePlannerService = RoutePlannerService;
exports.RoutePlannerService = RoutePlannerService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(logistic_delivery_entity_1.Delivery)),
    __param(1, (0, typeorm_1.InjectRepository)(order_delivery_entity_1.OrderDelivery)),
    __param(2, (0, typeorm_1.InjectRepository)(logistic_driver_entity_1.Driver)),
    __param(3, (0, typeorm_1.InjectRepository)(fleet_truck_entity_1.FleetTruck)),
    __param(4, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], RoutePlannerService);
//# sourceMappingURL=route-planner.service.js.map