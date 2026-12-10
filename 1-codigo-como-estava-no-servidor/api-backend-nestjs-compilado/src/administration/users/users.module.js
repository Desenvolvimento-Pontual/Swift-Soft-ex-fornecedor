"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const users_service_1 = require("./users.service");
const users_controller_1 = require("./users.controller");
const redis_module_1 = require("../../_common/redis/redis.module");
const roles_module_1 = require("../roles/roles.module");
const sensitive_fields_module_1 = require("../../privacy/sensitive-fields.module");
const account_block_module_1 = require("../../auth/account-block.module");
const storage_client_module_1 = require("../../_common/storage-client/storage-client.module");
const user_entity_1 = require("./user.entity");
const role_entity_1 = require("../roles/role.entity");
const department_entity_1 = require("../departments/department.entity");
const department_role_entity_1 = require("../departments/department-role.entity");
const refresh_token_entity_1 = require("../../auth/refresh-token.entity");
const account_block_entity_1 = require("../../auth/account-block.entity");
const customer_entity_1 = require("../customers/entities/customer.entity");
const user_customer_entity_1 = require("./user-customer.entity");
let UsersModule = class UsersModule {
};
exports.UsersModule = UsersModule;
exports.UsersModule = UsersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                role_entity_1.Role,
                department_entity_1.Department,
                department_role_entity_1.DepartmentRole,
                refresh_token_entity_1.RefreshToken,
                account_block_entity_1.AccountBlock,
                customer_entity_1.Customer,
                user_customer_entity_1.UserCustomer,
            ]),
            redis_module_1.RedisModule,
            roles_module_1.RolesModule,
            sensitive_fields_module_1.SensitiveFieldsModule,
            account_block_module_1.AccountBlockModule,
            storage_client_module_1.StorageClientModule,
        ],
        controllers: [users_controller_1.UsersController],
        providers: [users_service_1.UsersService],
        exports: [users_service_1.UsersService],
    })
], UsersModule);
//# sourceMappingURL=users.module.js.map