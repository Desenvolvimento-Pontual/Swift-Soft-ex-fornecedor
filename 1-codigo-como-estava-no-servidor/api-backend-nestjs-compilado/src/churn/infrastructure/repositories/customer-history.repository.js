"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerHistoryRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
let CustomerHistoryRepository = class CustomerHistoryRepository {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async *getCustomerHistoryCursor(minDays) {
        const query = `
      SELECT n.customer_id, n.created_at, n.payload->>'total' as total, jsonb_array_elements(n.payload->'items')->>'sku' as sku
      FROM negotiation n
      WHERE n.status = 'concluded' AND n.created_at >= $1 AND n.customer_id IS NOT NULL
      ORDER BY n.customer_id, n.created_at
    `;
        const minDate = new Date(Date.now() - minDays * 24 * 60 * 60 * 1000);
        const rows = await this.dataSource.query(query, [minDate]);
        let currentCustomer = null;
        let orders = [];
        for (const row of rows) {
            if (row.customer_id !== currentCustomer) {
                if (currentCustomer) {
                    yield this.buildHistory(currentCustomer, orders);
                }
                currentCustomer = row.customer_id;
                orders = [];
            }
            const orderDate = new Date(row.created_at);
            let order = orders.find((o) => o.date.getTime() === orderDate.getTime());
            if (!order) {
                order = {
                    date: orderDate,
                    total: row.total ? parseFloat(row.total) : 0,
                    items: [],
                };
                orders.push(order);
            }
            if (row.sku)
                order.items.push({ sku: row.sku });
        }
        if (currentCustomer) {
            yield this.buildHistory(currentCustomer, orders);
        }
    }
    async getCustomerHistory(customerId) {
        const query = `
      SELECT n.created_at, n.payload->>'total' as total, jsonb_array_elements(n.payload->'items')->>'sku' as sku
      FROM negotiation n
      WHERE n.customer_id = $1 AND n.status = 'concluded'
      ORDER BY n.created_at
    `;
        const result = await this.dataSource.query(query, [customerId]);
        if (!result.length)
            return null;
        const orders = [];
        let currentOrder = null;
        for (const row of result) {
            const orderDate = new Date(row.created_at);
            if (!currentOrder ||
                currentOrder.date.getTime() !== orderDate.getTime()) {
                currentOrder = {
                    date: orderDate,
                    total: parseFloat(row.total),
                    items: [],
                };
                orders.push(currentOrder);
            }
            if (row.sku)
                currentOrder.items.push({ sku: row.sku });
        }
        return { customerId, orders };
    }
    buildHistory(customerId, orders) {
        return { customerId, orders };
    }
};
exports.CustomerHistoryRepository = CustomerHistoryRepository;
exports.CustomerHistoryRepository = CustomerHistoryRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], CustomerHistoryRepository);
//# sourceMappingURL=customer-history.repository.js.map