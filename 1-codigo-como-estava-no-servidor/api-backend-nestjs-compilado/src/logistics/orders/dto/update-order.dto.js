"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateOrderDto = exports.updateOrderSchema = void 0;
const zod_1 = require("zod");
const order_entity_1 = require("../entities/order.entity");
exports.updateOrderSchema = zod_1.z
    .object({
    name: zod_1.z.string().trim().min(1).max(255).optional(),
    description: zod_1.z.string().trim().max(2000).optional().nullable(),
    status: zod_1.z.nativeEnum(order_entity_1.OrderStatus).optional(),
})
    .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar.',
});
class UpdateOrderDto {
}
exports.UpdateOrderDto = UpdateOrderDto;
UpdateOrderDto.schema = exports.updateOrderSchema;
//# sourceMappingURL=update-order.dto.js.map