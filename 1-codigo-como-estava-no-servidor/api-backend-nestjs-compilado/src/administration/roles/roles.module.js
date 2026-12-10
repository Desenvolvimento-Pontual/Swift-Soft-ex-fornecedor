"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RolesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const roles_service_1 = require("./roles.service");
const roles_controller_1 = require("./roles.controller");
const redis_module_1 = require("../../_common/redis/redis.module");
const role_entity_1 = require("./role.entity");
const user_entity_1 = require("../users/user.entity");
const company_entity_1 = require("../company/company.entity");
const rule_entity_1 = require("../rules/rule.entity");
const user_rule_entity_1 = require("../users/user-rule.entity");
const role_rule_entity_1 = require("./role-rule.entity");
const department_role_entity_1 = require("../departments/department-role.entity");
const department_entity_1 = require("../departments/department.entity");
let RolesModule = class RolesModule {
};
exports.RolesModule = RolesModule;
exports.RolesModule = RolesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                role_entity_1.Role,
                user_entity_1.User,
                company_entity_1.Company,
                rule_entity_1.Rule,
                user_rule_entity_1.UserRule,
                role_rule_entity_1.RoleRule,
                department_role_entity_1.DepartmentRole,
                department_entity_1.Department,
            ]),
            redis_module_1.RedisModule,
        ],
        controllers: [roles_controller_1.RolesController],
        providers: [roles_service_1.RolesService],
        exports: [roles_service_1.RolesService],
    })
], RolesModule);
//# sourceMappingURL=roles.module.js.map