"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TireModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../../../administration/roles/roles.module");
const user_entity_1 = require("../../../administration/users/user.entity");
const fleet_truck_entity_1 = require("../trucks/entities/fleet_truck.entity");
const fleet_tire_entity_1 = require("./entities/fleet-tire.entity");
const tire_controller_1 = require("./tire.controller");
const tire_service_1 = require("./tire.service");
let TireModule = class TireModule {
};
exports.TireModule = TireModule;
exports.TireModule = TireModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([fleet_tire_entity_1.FleetTire, fleet_truck_entity_1.FleetTruck, user_entity_1.User]),
            roles_module_1.RolesModule,
        ],
        controllers: [tire_controller_1.TireController],
        providers: [tire_service_1.TireService],
        exports: [tire_service_1.TireService],
    })
], TireModule);
//# sourceMappingURL=tire.module.js.map