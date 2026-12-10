import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from './entities/order.entity';
import { OrdersService } from './orders.service';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    findAll(page?: string | number, limit?: string | number, search?: string, status?: OrderStatus, deliveryDate?: string): Promise<{
        data: import("./entities/order.entity").Order[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findById(id: string): Promise<import("./entities/order.entity").Order>;
    updateOrder(id: string, body: UpdateOrderDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/order.entity").Order;
    }>;
}
