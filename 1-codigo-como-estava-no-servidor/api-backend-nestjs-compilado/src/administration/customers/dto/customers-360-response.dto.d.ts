export type Customer360FinancialStatus = 'current' | 'overdue';
export type Customer360Row = {
    customerId: string;
    customerName: string;
    creditLimit: number;
    availableBalance: number;
    financialStatus: Customer360FinancialStatus;
    financialStatusLabel: string;
    overdueDays: number;
    overdueAmount: number;
    creditHistorySummary: string;
    purchaseHistorySummary: string;
};
export type Customers360Response = {
    summary: {
        totalCreditLimit: number;
        totalOverdueAmount: number;
        overdueCustomersCount: number;
    };
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    data: Customer360Row[];
};
