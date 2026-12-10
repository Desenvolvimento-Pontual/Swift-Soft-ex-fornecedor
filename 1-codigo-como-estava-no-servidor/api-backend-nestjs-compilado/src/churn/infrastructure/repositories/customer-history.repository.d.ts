import { DataSource } from 'typeorm';
import { CustomerHistory } from '../../domain/interfaces/customer-history.interface';
export declare class CustomerHistoryRepository {
    private dataSource;
    constructor(dataSource: DataSource);
    getCustomerHistoryCursor(minDays: number): AsyncGenerator<CustomerHistory>;
    getCustomerHistory(customerId: string): Promise<CustomerHistory | null>;
    private buildHistory;
}
