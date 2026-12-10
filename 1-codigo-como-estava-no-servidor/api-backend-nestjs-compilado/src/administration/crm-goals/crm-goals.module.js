"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrmGoalsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_module_1 = require("../roles/roles.module");
const crm_goal_entity_1 = require("./entities/crm-goal.entity");
const crm_goals_service_1 = require("./crm-goals.service");
const crm_goals_controller_1 = require("./crm-goals.controller");
const product_entity_1 = require("../products/product.entity");
const audit_module_1 = require("../../audit/audit.module");
const user_entity_1 = require("../users/user.entity");
let CrmGoalsModule = class CrmGoalsModule {
};
exports.CrmGoalsModule = CrmGoalsModule;
exports.CrmGoalsModule = CrmGoalsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([crm_goal_entity_1.CrmGoal, product_entity_1.Product, user_entity_1.User]),
            roles_module_1.RolesModule,
            audit_module_1.AuditModule,
        ],
        controllers: [crm_goals_controller_1.CrmGoalsController],
        providers: [crm_goals_service_1.CrmGoalsService],
        exports: [typeorm_1.TypeOrmModule, crm_goals_service_1.CrmGoalsService],
    })
], CrmGoalsModule);
//# sourceMappingURL=crm-goals.module.js.map