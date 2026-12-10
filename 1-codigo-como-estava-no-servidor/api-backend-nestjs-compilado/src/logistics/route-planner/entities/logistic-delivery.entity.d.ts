import { FleetTruck } from '../../fleet/trucks/entities/fleet_truck.entity';
import { Driver } from './logistic-driver.entity';
import { OrderDelivery } from './order-delivery.entity';
export declare enum LogisticDeliveryStatus {
    PENDING = "PENDING",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED"
}
export declare class Delivery {
    id: string;
    driverId: string;
    truckId: string;
    scheduledAt: Date;
    startedAt: Date | null;
    finishedAt: Date | null;
    status: LogisticDeliveryStatus;
    driver?: Driver;
    truck?: FleetTruck;
    orders?: OrderDelivery[];
    createdAt: Date;
    updatedAt: Date;
}
