import { User } from './user.entity';
import { Customer } from '../customers/entities/customer.entity';
export declare class UserCustomer {
    id: string;
    userId: string;
    customerId: string;
    user: User;
    customer: Customer;
    createdAt: Date;
}
