"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TruckDocumentsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../../../../administration/roles/roles.module");
const storage_client_module_1 = require("../../../../_common/storage-client/storage-client.module");
const user_entity_1 = require("../../../../administration/users/user.entity");
const fleet_truck_entity_1 = require("../entities/fleet_truck.entity");
const fleet_truck_documents_entity_1 = require("./entities/fleet-truck-documents.entity");
const truck_documents_controller_1 = require("./truck-documents.controller");
const truck_documents_service_1 = require("./truck-documents.service");
let TruckDocumentsModule = class TruckDocumentsModule {
};
exports.TruckDocumentsModule = TruckDocumentsModule;
exports.TruckDocumentsModule = TruckDocumentsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([fleet_truck_documents_entity_1.FleetTruckDocuments, fleet_truck_entity_1.FleetTruck, user_entity_1.User]),
            roles_module_1.RolesModule,
            storage_client_module_1.StorageClientModule,
        ],
        controllers: [truck_documents_controller_1.TruckDocumentsController],
        providers: [truck_documents_service_1.TruckDocumentsService],
        exports: [truck_documents_service_1.TruckDocumentsService],
    })
], TruckDocumentsModule);
//# sourceMappingURL=truck-documents.module.js.map