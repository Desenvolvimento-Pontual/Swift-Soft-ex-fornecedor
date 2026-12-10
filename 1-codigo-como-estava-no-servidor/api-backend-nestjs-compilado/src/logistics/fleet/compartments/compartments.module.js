"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompartmentsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const fleet_compartment_entity_1 = require("./entities/fleet_compartment.entity");
const fleet_tank_entity_1 = require("../tanks/entities/fleet-tank.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
const roles_module_1 = require("../../../administration/roles/roles.module");
const compartments_service_1 = require("./compartments.service");
const compartments_controller_1 = require("./compartments.controller");
let CompartmentsModule = class CompartmentsModule {
};
exports.CompartmentsModule = CompartmentsModule;
exports.CompartmentsModule = CompartmentsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([fleet_compartment_entity_1.FleetCompartment, fleet_tank_entity_1.FleetTank, user_entity_1.User]),
            roles_module_1.RolesModule,
        ],
        controllers: [compartments_controller_1.CompartmentsController],
        providers: [compartments_service_1.CompartmentsService],
        exports: [compartments_service_1.CompartmentsService],
    })
], CompartmentsModule);
//# sourceMappingURL=compartments.module.js.map