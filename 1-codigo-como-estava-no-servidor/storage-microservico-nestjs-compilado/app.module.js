"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const env_validation_1 = require("./common/config/env.validation");
const core_1 = require("@nestjs/core");
const api_key_guard_1 = require("./common/guards/api-key.guard");
const files_module_1 = require("./files/files.module");
const prisma_module_1 = require("./prisma/prisma.module");
const storage_module_1 = require("./storage/storage.module");
const config_2 = require("@nestjs/config");
const common_2 = require("@nestjs/common");
let HealthController = class HealthController {
    constructor(cfg) {
        this.cfg = cfg;
    }
    health() {
        if (this.cfg.get('HEALTH_PUBLIC') !== true && this.cfg.get('HEALTH_PUBLIC') !== 'true') {
        }
        return { ok: true, ts: new Date().toISOString() };
    }
};
__decorate([
    (0, common_2.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HealthController.prototype, "health", null);
HealthController = __decorate([
    (0, common_2.Controller)(),
    __metadata("design:paramtypes", [config_2.ConfigService])
], HealthController);
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                validate: env_validation_1.envValidation,
            }),
            prisma_module_1.PrismaModule,
            storage_module_1.StorageModule,
            files_module_1.FilesModule,
        ],
        controllers: [HealthController],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: api_key_guard_1.ApiKeyGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map