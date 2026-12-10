"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const notifications_service_1 = require("./notifications.service");
const notifications_controller_1 = require("./notifications.controller");
const notification_entity_1 = require("./notification.entity");
const user_entity_1 = require("../administration/users/user.entity");
const rule_entity_1 = require("../administration/rules/rule.entity");
const role_rule_entity_1 = require("../administration/roles/role-rule.entity");
const user_rule_entity_1 = require("../administration/users/user-rule.entity");
const fleet_truck_documents_entity_1 = require("../logistics/fleet/trucks/truck-documents/entities/fleet-truck-documents.entity");
const fleet_driver_document_entity_1 = require("../logistics/fleet/trucks/driver-documents/entities/fleet-driver-document.entity");
const roles_module_1 = require("../administration/roles/roles.module");
const fleet_document_expiration_job_1 = require("./jobs/fleet-document-expiration.job");
let NotificationsModule = class NotificationsModule {
};
exports.NotificationsModule = NotificationsModule;
exports.NotificationsModule = NotificationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                notification_entity_1.Notification,
                user_entity_1.User,
                rule_entity_1.Rule,
                role_rule_entity_1.RoleRule,
                user_rule_entity_1.UserRule,
                fleet_truck_documents_entity_1.FleetTruckDocuments,
                fleet_driver_document_entity_1.FleetDriverDocument,
            ]),
            roles_module_1.RolesModule,
        ],
        controllers: [notifications_controller_1.NotificationsController],
        providers: [notifications_service_1.NotificationsService, fleet_document_expiration_job_1.FleetDocumentExpirationJob],
        exports: [notifications_service_1.NotificationsService],
    })
], NotificationsModule);
//# sourceMappingURL=notifications.module.js.map