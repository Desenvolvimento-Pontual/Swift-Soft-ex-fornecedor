import { Repository } from 'typeorm';
import { FleetTruck } from '../fleet/trucks/entities/fleet_truck.entity';
import { Order } from '../orders/entities/order.entity';
import { CreateRoutePlannerOrdersDto } from './dto/create-route-planner-orders.dto';
import { ListRoutePlannerDto } from './dto/list-route-planner.dto';
import { Delivery } from './entities/logistic-delivery.entity';
import { Driver } from './entities/logistic-driver.entity';
import { OrderDelivery } from './entities/order-delivery.entity';
export declare class RoutePlannerService {
    private readonly deliveryRepo;
    private readonly orderDeliveryRepo;
    private readonly driverRepo;
    private readonly truckRepo;
    private readonly orderRepo;
    constructor(deliveryRepo: Repository<Delivery>, orderDeliveryRepo: Repository<OrderDelivery>, driverRepo: Repository<Driver>, truckRepo: Repository<FleetTruck>, orderRepo: Repository<Order>);
    listDeliveries(query: ListRoutePlannerDto): Promise<{
        data: Delivery[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    createRoutePlannerOrders(body: CreateRoutePlannerOrdersDto): Promise<Delivery>;
    startTrip(deliveryId: string, requesterUserId: string): Promise<Delivery>;
    finishTrip(deliveryId: string, requesterUserId: string): Promise<Delivery>;
    findDelivery(id: string): Promise<Delivery>;
    private recalculateTruckOperationalStatus;
}
