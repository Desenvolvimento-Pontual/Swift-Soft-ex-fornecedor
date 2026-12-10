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
var OrdersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const node_crypto_1 = require("node:crypto");
const typeorm_2 = require("typeorm");
const negotiation_entity_1 = require("../../administration/negotiations/negotiation.entity");
const user_entity_1 = require("../../administration/users/user.entity");
const order_audit_entity_1 = require("./entities/order-audit.entity");
const order_entity_1 = require("./entities/order.entity");
let OrdersService = OrdersService_1 = class OrdersService {
    constructor(orderRepo, auditRepo, negotiationRepo, userRepo) {
        this.orderRepo = orderRepo;
        this.auditRepo = auditRepo;
        this.negotiationRepo = negotiationRepo;
        this.userRepo = userRepo;
    }
    async findAllOrders(params) {
        const page = Math.max(1, Number(params.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
        const skip = (page - 1) * limit;
        const qb = this.orderRepo
            .createQueryBuilder('o')
            .leftJoinAndSelect('o.negotiation', 'n')
            .leftJoinAndSelect('n.customer', 'customer')
            .leftJoinAndSelect('customer.company', 'company')
            .orderBy('o.createdAt', 'DESC')
            .skip(skip)
            .take(limit);
        if (params.search?.trim()) {
            qb.andWhere('(o.name ILIKE :search OR o.description ILIKE :search)', {
                search: `%${params.search.trim()}%`,
            });
        }
        const normalizedStatus = this.normalizeOrderStatus(params.status);
        if (normalizedStatus) {
            qb.andWhere('o.status = :status', { status: normalizedStatus });
        }
        if (params.deliveryDate?.trim()) {
            qb.andWhere("n.payload ->> 'deliveryDate' = :deliveryDate", {
                deliveryDate: params.deliveryDate.trim(),
            });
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
    normalizeOrderStatus(status) {
        if (!status)
            return undefined;
        if (Object.values(order_entity_1.OrderStatus).includes(status)) {
            return status;
        }
        const normalized = String(status).trim().toLowerCase().replace(/\s+/g, '_');
        return OrdersService_1.STATUS_ALIASES[normalized];
    }
    async findOrderById(id) {
        const order = await this.orderRepo
            .createQueryBuilder('o')
            .leftJoinAndSelect('o.negotiation', 'n')
            .leftJoinAndSelect('n.customer', 'customer')
            .leftJoinAndSelect('customer.company', 'company')
            .where('o.id = :id', { id })
            .getOne();
        if (!order)
            throw new common_1.NotFoundException('Pedido logístico não encontrado.');
        return order;
    }
    async updateOrder(id, body, requesterId) {
        const order = await this.orderRepo.findOne({ where: { id } });
        if (!order)
            throw new common_1.NotFoundException('Pedido logístico não encontrado.');
        const before = this.toAuditSnapshot(order);
        if (typeof body.name !== 'undefined') {
            order.name = body.name;
        }
        if (typeof body.description !== 'undefined') {
            order.description = body.description ?? null;
        }
        if (typeof body.status !== 'undefined') {
            order.status = body.status;
        }
        const saved = await this.orderRepo.save(order);
        await this.registerAudit(saved, before, saved, requesterId, 'update');
        return { message: 'Pedido atualizado com sucesso.', data: saved };
    }
    async deleteOrder(id, requesterId) {
        const order = await this.orderRepo.findOne({ where: { id } });
        if (!order)
            throw new common_1.NotFoundException('Pedido logístico não encontrado.');
        await this.orderRepo.softDelete(id);
        await this.registerAudit(order, order, null, requesterId, 'delete');
        return { message: 'Pedido removido com sucesso.' };
    }
    async setOrderStatus(id, status, requesterId) {
        const order = await this.orderRepo.findOne({ where: { id } });
        if (!order)
            throw new common_1.NotFoundException('Pedido logístico não encontrado.');
        const before = this.toAuditSnapshot(order);
        order.status = status;
        const saved = await this.orderRepo.save(order);
        await this.registerAudit(saved, before, saved, requesterId, 'status');
        return saved;
    }
    async createLogisticOrderFromNegotiation(negotiationId, requesterId) {
        const existing = await this.orderRepo.findOne({ where: { negotiationId } });
        if (existing)
            return existing;
        const negotiation = await this.negotiationRepo.findOne({
            where: { id: negotiationId },
            relations: ['customer'],
        });
        if (!negotiation) {
            throw new common_1.NotFoundException('Negociação não encontrada para gerar pedido.');
        }
        const payload = negotiation.payload && typeof negotiation.payload === 'object'
            ? negotiation.payload
            : {};
        const order = this.orderRepo.create({
            negotiationId,
            name: payload.orderName ??
                payload.title ??
                payload.serviceName ??
                negotiation.customer?.displayName ??
                `Pedido ${negotiation.id.slice(0, 8)}`,
            description: payload.description ?? null,
            status: order_entity_1.OrderStatus.PENDING,
        });
        const saved = await this.orderRepo.save(order);
        await this.registerAudit(saved, null, saved, requesterId, 'create');
        return saved;
    }
    async createOrder(body, requesterId) {
        const created = this.orderRepo.create({
            negotiationId: body.negotiationId,
            name: body.name,
            description: body.description ?? null,
            status: body.status ?? order_entity_1.OrderStatus.PENDING,
        });
        const saved = await this.orderRepo.save(created);
        await this.registerAudit(saved, null, saved, requesterId, 'create');
        return saved;
    }
    async registerAudit(order, before, after, requesterId, action) {
        const user = await this.userRepo.findOne({
            where: { id: requesterId },
            select: { id: true, name: true },
        });
        const actionLabel = {
            create: 'criou',
            update: 'atualizou',
            delete: 'removeu',
            status: 'alterou status de',
        };
        const audit = this.auditRepo.create({
            id: (0, node_crypto_1.randomUUID)(),
            logisticOrderId: order.id,
            description: `Usuário ${actionLabel[action]} pedido logístico ${order.id}`,
            object: {
                user: {
                    id: requesterId,
                    name: user?.name ?? 'Usuário desconhecido',
                },
                before: this.toAuditSnapshot(before),
                after: this.toAuditSnapshot(after),
                action,
            },
        });
        await this.auditRepo.save(audit);
    }
    toAuditSnapshot(data) {
        if (!data)
            return null;
        if (data instanceof order_entity_1.Order) {
            return {
                id: data.id,
                name: data.name,
                description: data.description,
                status: data.status,
                negotiationId: data.negotiationId,
                createdAt: data.createdAt,
                updatedAt: data.updatedAt,
                deletedAt: data.deletedAt,
            };
        }
        return { ...data };
    }
};
exports.OrdersService = OrdersService;
OrdersService.STATUS_ALIASES = {
    pending: order_entity_1.OrderStatus.PENDING,
    processing: order_entity_1.OrderStatus.EM_ROTA,
    in_progress: order_entity_1.OrderStatus.EM_ROTA,
    on_route: order_entity_1.OrderStatus.EM_ROTA,
    completed: order_entity_1.OrderStatus.CONCLUIDA,
    planned: order_entity_1.OrderStatus.PLANEJADA,
    delayed: order_entity_1.OrderStatus.ATRASADA,
};
exports.OrdersService = OrdersService = OrdersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(order_audit_entity_1.OrderAudit)),
    __param(2, (0, typeorm_1.InjectRepository)(negotiation_entity_1.Negotiation)),
    __param(3, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OrdersService);
//# sourceMappingURL=orders.service.js.map