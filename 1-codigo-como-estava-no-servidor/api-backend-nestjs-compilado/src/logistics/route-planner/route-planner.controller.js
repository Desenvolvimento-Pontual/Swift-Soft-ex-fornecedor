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
exports.RoutePlannerController = void 0;
const common_1 = require("@nestjs/common");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
const zod_validation_pipe_1 = require("../../_common/pipes/zod-validation.pipe");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const route_planner_service_1 = require("./route-planner.service");
const create_route_planner_orders_dto_1 = require("./dto/create-route-planner-orders.dto");
const list_route_planner_dto_1 = require("./dto/list-route-planner.dto");
let RoutePlannerController = class RoutePlannerController {
    constructor(routePlannerService) {
        this.routePlannerService = routePlannerService;
    }
    createRoutePlannerOrders(body) {
        return this.routePlannerService.createRoutePlannerOrders(body);
    }
    startTrip(id, requesterUserId) {
        return this.routePlannerService.startTrip(id, requesterUserId);
    }
    finishTrip(id, requesterUserId) {
        return this.routePlannerService.finishTrip(id, requesterUserId);
    }
    listDeliveries(query) {
        return this.routePlannerService.listDeliveries(query);
    }
    findDelivery(id) {
        return this.routePlannerService.findDelivery(id);
    }
};
exports.RoutePlannerController = RoutePlannerController;
__decorate([
    (0, common_1.Post)('orders'),
    (0, rule_decorator_1.Authz)(['orders.create', 'fleet.logistics.read']),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_route_planner_orders_dto_1.CreateRoutePlannerOrdersDto]),
    __metadata("design:returntype", void 0)
], RoutePlannerController.prototype, "createRoutePlannerOrders", null);
__decorate([
    (0, common_1.Post)(':id/start-trip'),
    (0, rule_decorator_1.Authz)(['orders.update', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RoutePlannerController.prototype, "startTrip", null);
__decorate([
    (0, common_1.Post)(':id/finish-trip'),
    (0, rule_decorator_1.Authz)(['orders.update', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RoutePlannerController.prototype, "finishTrip", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)(['orders.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_route_planner_dto_1.ListRoutePlannerDto]),
    __metadata("design:returntype", void 0)
], RoutePlannerController.prototype, "listDeliveries", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)(['orders.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RoutePlannerController.prototype, "findDelivery", null);
exports.RoutePlannerController = RoutePlannerController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('logistics/route-planner'),
    __metadata("design:paramtypes", [route_planner_service_1.RoutePlannerService])
], RoutePlannerController);
//# sourceMappingURL=route-planner.controller.js.map