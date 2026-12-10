"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FleetOverviewModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../../../administration/roles/roles.module");
const user_entity_1 = require("../../../administration/users/user.entity");
const rule_entity_1 = require("../../../administration/rules/rule.entity");
const user_rule_entity_1 = require("../../../administration/users/user-rule.entity");
const role_rule_entity_1 = require("../../../administration/roles/role-rule.entity");
const fleet_carrier_entity_1 = require("../carriers/entities/fleet-carrier.entity");
const fleet_entity_1 = require("../fleets/entities/fleet.entity");
const fleet_truck_entity_1 = require("../trucks/entities/fleet_truck.entity");
const fleet_truck_documents_entity_1 = require("../trucks/truck-documents/entities/fleet-truck-documents.entity");
const fleet_driver_document_entity_1 = require("../trucks/driver-documents/entities/fleet-driver-document.entity");
const fleet_tank_entity_1 = require("../tanks/entities/fleet-tank.entity");
const fleet_compartment_entity_1 = require("../compartments/entities/fleet_compartment.entity");
const fleet_tire_entity_1 = require("../tire/entities/fleet-tire.entity");
const overview_controller_1 = require("./overview.controller");
const overview_service_1 = require("./overview.service");
let FleetOverviewModule = class FleetOverviewModule {
};
exports.FleetOverviewModule = FleetOverviewModule;
exports.FleetOverviewModule = FleetOverviewModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                rule_entity_1.Rule,
                user_rule_entity_1.UserRule,
                role_rule_entity_1.RoleRule,
                fleet_carrier_entity_1.FleetCarrier,
                fleet_entity_1.Fleet,
                fleet_truck_entity_1.FleetTruck,
                fleet_truck_documents_entity_1.FleetTruckDocuments,
                fleet_driver_document_entity_1.FleetDriverDocument,
                fleet_tank_entity_1.FleetTank,
                fleet_compartment_entity_1.FleetCompartment,
                fleet_tire_entity_1.FleetTire,
            ]),
            roles_module_1.RolesModule,
        ],
        controllers: [overview_controller_1.FleetOverviewController],
        providers: [overview_service_1.FleetOverviewService],
        exports: [overview_service_1.FleetOverviewService],
    })
], FleetOverviewModule);
//# sourceMappingURL=overview.module.js.map