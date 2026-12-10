"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoutePlannerModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../../administration/roles/roles.module");
const user_entity_1 = require("../../administration/users/user.entity");
const fleet_truck_entity_1 = require("../fleet/trucks/entities/fleet_truck.entity");
const order_entity_1 = require("../orders/entities/order.entity");
const logistic_delivery_entity_1 = require("./entities/logistic-delivery.entity");
const logistic_driver_entity_1 = require("./entities/logistic-driver.entity");
const order_delivery_entity_1 = require("./entities/order-delivery.entity");
const route_planner_controller_1 = require("./route-planner.controller");
const route_planner_service_1 = require("./route-planner.service");
let RoutePlannerModule = class RoutePlannerModule {
};
exports.RoutePlannerModule = RoutePlannerModule;
exports.RoutePlannerModule = RoutePlannerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            roles_module_1.RolesModule,
            typeorm_1.TypeOrmModule.forFeature([
                logistic_delivery_entity_1.Delivery,
                order_delivery_entity_1.OrderDelivery,
                logistic_driver_entity_1.Driver,
                order_entity_1.Order,
                fleet_truck_entity_1.FleetTruck,
                user_entity_1.User,
            ]),
        ],
        controllers: [route_planner_controller_1.RoutePlannerController],
        providers: [route_planner_service_1.RoutePlannerService],
        exports: [route_planner_service_1.RoutePlannerService],
    })
], RoutePlannerModule);
//# sourceMappingURL=route-planner.module.js.map