import { Customer } from './customer.entity';
export declare class CustomerBranch {
    id: string;
    parentId: string;
    childId: string;
    note: string | null;
    since: Date | null;
    until: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    parent?: Customer;
    child?: Customer;
}
