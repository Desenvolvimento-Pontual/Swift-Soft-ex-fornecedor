"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SensitiveFieldsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const sensitive_fields_service_1 = require("./sensitive-fields.service");
const sensitive_fields_controller_1 = require("./sensitive-fields.controller");
const sensitive_field_entity_1 = require("./sensitive-field.entity");
const redis_module_1 = require("../_common/redis/redis.module");
const roles_module_1 = require("../administration/roles/roles.module");
let SensitiveFieldsModule = class SensitiveFieldsModule {
};
exports.SensitiveFieldsModule = SensitiveFieldsModule;
exports.SensitiveFieldsModule = SensitiveFieldsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([sensitive_field_entity_1.SensitiveField]),
            redis_module_1.RedisModule,
            roles_module_1.RolesModule,
        ],
        controllers: [sensitive_fields_controller_1.SensitiveFieldsController],
        providers: [sensitive_fields_service_1.SensitiveFieldsService],
        exports: [sensitive_fields_service_1.SensitiveFieldsService],
    })
], SensitiveFieldsModule);
//# sourceMappingURL=sensitive-fields.module.js.map