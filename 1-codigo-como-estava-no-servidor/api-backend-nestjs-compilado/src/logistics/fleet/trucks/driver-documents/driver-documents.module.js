"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DriverDocumentsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../../../../administration/roles/roles.module");
const storage_client_module_1 = require("../../../../_common/storage-client/storage-client.module");
const user_entity_1 = require("../../../../administration/users/user.entity");
const user_rule_entity_1 = require("../../../../administration/users/user-rule.entity");
const fleet_driver_document_entity_1 = require("./entities/fleet-driver-document.entity");
const driver_documents_controller_1 = require("./driver-documents.controller");
const driver_documents_service_1 = require("./driver-documents.service");
let DriverDocumentsModule = class DriverDocumentsModule {
};
exports.DriverDocumentsModule = DriverDocumentsModule;
exports.DriverDocumentsModule = DriverDocumentsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([fleet_driver_document_entity_1.FleetDriverDocument, user_entity_1.User, user_rule_entity_1.UserRule]),
            roles_module_1.RolesModule,
            storage_client_module_1.StorageClientModule,
        ],
        controllers: [driver_documents_controller_1.DriverDocumentsController],
        providers: [driver_documents_service_1.DriverDocumentsService],
        exports: [driver_documents_service_1.DriverDocumentsService],
    })
], DriverDocumentsModule);
//# sourceMappingURL=driver-documents.module.js.map