"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NegotiationsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const negotiation_entity_1 = require("./negotiation.entity");
const negotiations_service_1 = require("./negotiations.service");
const negotiations_controller_1 = require("./negotiations.controller");
const roles_module_1 = require("../roles/roles.module");
const audit_module_1 = require("../../audit/audit.module");
const movements_module_1 = require("../../logistics/storage/movements/movements.module");
const orders_module_1 = require("../../logistics/orders/orders.module");
const user_entity_1 = require("../users/user.entity");
const stage_entity_1 = require("../stages/stage.entity");
const negotiation_market_indicators_snapshot_entity_1 = require("./negotiation-market-indicators-snapshot.entity");
const product_entity_1 = require("../products/product.entity");
const address_entity_1 = require("../customers/entities/address.entity");
const crm_goal_entity_1 = require("../crm-goals/entities/crm-goal.entity");
let NegotiationsModule = class NegotiationsModule {
};
exports.NegotiationsModule = NegotiationsModule;
exports.NegotiationsModule = NegotiationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                negotiation_entity_1.Negotiation,
                user_entity_1.User,
                stage_entity_1.Stage,
                product_entity_1.Product,
                address_entity_1.Address,
                crm_goal_entity_1.CrmGoal,
            ]),
            typeorm_1.TypeOrmModule.forFeature([negotiation_market_indicators_snapshot_entity_1.NegotiationMarketIndicatorsSnapshot]),
            roles_module_1.RolesModule,
            audit_module_1.AuditModule,
            movements_module_1.StorageMovementsModule,
            orders_module_1.OrdersModule,
        ],
        controllers: [negotiations_controller_1.NegotiationsController],
        providers: [negotiations_service_1.NegotiationsService],
    })
], NegotiationsModule);
//# sourceMappingURL=negotiations.module.js.map