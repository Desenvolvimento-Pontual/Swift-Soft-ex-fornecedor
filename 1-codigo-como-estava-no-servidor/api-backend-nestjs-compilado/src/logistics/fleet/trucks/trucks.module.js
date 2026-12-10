"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrucksModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const fleet_truck_entity_1 = require("./entities/fleet_truck.entity");
const trucks_service_1 = require("./trucks.service");
const trucks_controller_1 = require("./trucks.controller");
const user_entity_1 = require("../../../administration/users/user.entity");
const user_rule_entity_1 = require("../../../administration/users/user-rule.entity");
const rule_entity_1 = require("../../../administration/rules/rule.entity");
const roles_module_1 = require("../../../administration/roles/roles.module");
const fleet_entity_1 = require("../fleets/entities/fleet.entity");
let TrucksModule = class TrucksModule {
};
exports.TrucksModule = TrucksModule;
exports.TrucksModule = TrucksModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([fleet_truck_entity_1.FleetTruck, user_entity_1.User, user_rule_entity_1.UserRule, rule_entity_1.Rule, fleet_entity_1.Fleet]),
            roles_module_1.RolesModule,
        ],
        controllers: [trucks_controller_1.TrucksController],
        providers: [trucks_service_1.TrucksService],
        exports: [trucks_service_1.TrucksService],
    })
], TrucksModule);
//# sourceMappingURL=trucks.module.js.map