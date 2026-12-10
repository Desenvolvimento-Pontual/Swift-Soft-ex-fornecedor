export interface OrderItem {
    sku: string;
}
export interface Order {
    date: Date;
    total: number;
    items: OrderItem[];
}
export interface CustomerHistory {
    customerId: string;
    orders: Order[];
}
