"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateOrderDto = exports.createOrderSchema = void 0;
const zod_1 = require("zod");
const order_entity_1 = require("../entities/order.entity");
exports.createOrderSchema = zod_1.z.object({
    negotiationId: zod_1.z.string().uuid(),
    name: zod_1.z.string().trim().min(1).max(255),
    description: zod_1.z.string().trim().max(2000).optional().nullable(),
    status: zod_1.z.nativeEnum(order_entity_1.OrderStatus).optional(),
});
class CreateOrderDto {
}
exports.CreateOrderDto = CreateOrderDto;
CreateOrderDto.schema = exports.createOrderSchema;
//# sourceMappingURL=create-order.dto.js.map