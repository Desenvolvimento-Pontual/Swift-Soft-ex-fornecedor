import { Order } from '../../orders/entities/order.entity';
import { Delivery } from './logistic-delivery.entity';
export declare class OrderDelivery {
    id: string;
    orderId: string;
    deliveryId: string;
    orderPosition: number;
    startedAt: Date | null;
    order?: Order;
    delivery?: Delivery;
    createdAt: Date;
}
