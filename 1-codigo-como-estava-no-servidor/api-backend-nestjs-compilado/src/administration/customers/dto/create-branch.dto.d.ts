import { CreateCustomerDto } from './create-customer.dto';
export declare class CreateBranchDto {
    existingCustomerId?: string;
    createCustomer?: CreateCustomerDto;
    note?: string;
    since?: string;
    until?: string;
}
