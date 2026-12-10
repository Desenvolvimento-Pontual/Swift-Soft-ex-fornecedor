import { RoutePlannerService } from './route-planner.service';
import { CreateRoutePlannerOrdersDto } from './dto/create-route-planner-orders.dto';
import { ListRoutePlannerDto } from './dto/list-route-planner.dto';
export declare class RoutePlannerController {
    private readonly routePlannerService;
    constructor(routePlannerService: RoutePlannerService);
    createRoutePlannerOrders(body: CreateRoutePlannerOrdersDto): Promise<import("./entities/logistic-delivery.entity").Delivery>;
    startTrip(id: string, requesterUserId: string): Promise<import("./entities/logistic-delivery.entity").Delivery>;
    finishTrip(id: string, requesterUserId: string): Promise<import("./entities/logistic-delivery.entity").Delivery>;
    listDeliveries(query: ListRoutePlannerDto): Promise<{
        data: import("./entities/logistic-delivery.entity").Delivery[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findDelivery(id: string): Promise<import("./entities/logistic-delivery.entity").Delivery>;
}
