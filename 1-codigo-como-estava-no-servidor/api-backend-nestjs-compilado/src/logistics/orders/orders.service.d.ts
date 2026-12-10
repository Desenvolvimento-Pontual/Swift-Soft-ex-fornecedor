import { Repository } from 'typeorm';
import { Negotiation } from '../../administration/negotiations/negotiation.entity';
import { User } from '../../administration/users/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderAudit } from './entities/order-audit.entity';
import { Order, OrderStatus } from './entities/order.entity';
export declare class OrdersService {
    private readonly orderRepo;
    private readonly auditRepo;
    private readonly negotiationRepo;
    private readonly userRepo;
    private static readonly STATUS_ALIASES;
    constructor(orderRepo: Repository<Order>, auditRepo: Repository<OrderAudit>, negotiationRepo: Repository<Negotiation>, userRepo: Repository<User>);
    findAllOrders(params: {
        page?: number;
        limit?: number;
        search?: string;
        status?: OrderStatus;
        deliveryDate?: string;
    }): Promise<{
        data: Order[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    private normalizeOrderStatus;
    findOrderById(id: string): Promise<Order>;
    updateOrder(id: string, body: UpdateOrderDto, requesterId: string): Promise<{
        message: string;
        data: Order;
    }>;
    deleteOrder(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    setOrderStatus(id: string, status: OrderStatus, requesterId: string): Promise<Order>;
    createLogisticOrderFromNegotiation(negotiationId: string, requesterId: string): Promise<Order>;
    createOrder(body: CreateOrderDto, requesterId: string): Promise<Order>;
    private registerAudit;
    private toAuditSnapshot;
}
