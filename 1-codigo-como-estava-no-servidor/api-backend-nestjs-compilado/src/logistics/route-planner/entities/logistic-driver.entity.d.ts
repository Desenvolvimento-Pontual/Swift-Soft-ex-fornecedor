import { User } from '../../../administration/users/user.entity';
import { FleetTruck } from '../../fleet/trucks/entities/fleet_truck.entity';
export declare class Driver {
    id: string;
    userId: string;
    truckId: string | null;
    user?: User;
    preferredTruck?: FleetTruck | null;
    createdAt: Date;
    updatedAt: Date;
}
