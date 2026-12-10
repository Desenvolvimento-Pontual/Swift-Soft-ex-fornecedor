"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FleetsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../../../administration/roles/roles.module");
const user_entity_1 = require("../../../administration/users/user.entity");
const fleet_carrier_entity_1 = require("../carriers/entities/fleet-carrier.entity");
const fleet_entity_1 = require("./entities/fleet.entity");
const fleets_controller_1 = require("./fleets.controller");
const fleets_service_1 = require("./fleets.service");
let FleetsModule = class FleetsModule {
};
exports.FleetsModule = FleetsModule;
exports.FleetsModule = FleetsModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([fleet_entity_1.Fleet, fleet_carrier_entity_1.FleetCarrier, user_entity_1.User]), roles_module_1.RolesModule],
        controllers: [fleets_controller_1.FleetsController],
        providers: [fleets_service_1.FleetsService],
        exports: [fleets_service_1.FleetsService],
    })
], FleetsModule);
//# sourceMappingURL=fleets.module.js.map