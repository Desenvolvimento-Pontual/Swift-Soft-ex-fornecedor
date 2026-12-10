"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FunnelsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const funnels_entity_1 = require("./funnels.entity");
const funnels_service_1 = require("./funnels.service");
const funnels_controller_1 = require("./funnels.controller");
const roles_module_1 = require("../roles/roles.module");
const audit_module_1 = require("../../audit/audit.module");
const user_entity_1 = require("../users/user.entity");
const stage_entity_1 = require("../stages/stage.entity");
let FunnelsModule = class FunnelsModule {
};
exports.FunnelsModule = FunnelsModule;
exports.FunnelsModule = FunnelsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([funnels_entity_1.Funnel, user_entity_1.User, stage_entity_1.Stage]),
            roles_module_1.RolesModule,
            audit_module_1.AuditModule,
        ],
        controllers: [funnels_controller_1.FunnelsController],
        providers: [funnels_service_1.FunnelsService],
    })
], FunnelsModule);
//# sourceMappingURL=funnels.module.js.map