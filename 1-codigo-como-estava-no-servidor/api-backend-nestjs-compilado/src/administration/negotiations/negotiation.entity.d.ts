import { User } from '../users/user.entity';
import { Customer } from '../customers/entities/customer.entity';
import { Stage } from '../stages/stage.entity';
export declare class Negotiation {
    id: string;
    status: string;
    customerId: string | null;
    stageId: string | null;
    createdById: string;
    payload: any;
    createdBy?: User | null;
    customer?: Customer | null;
    stage?: Stage | null;
    createdAt: Date;
    updatedAt: Date;
}
