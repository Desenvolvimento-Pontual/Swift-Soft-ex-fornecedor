"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const typeorm_1 = require("@nestjs/typeorm");
const users_module_1 = require("../administration/users/users.module");
const roles_module_1 = require("../administration/roles/roles.module");
const redis_module_1 = require("../_common/redis/redis.module");
const mail_module_1 = require("../_common/mail/mail.module");
const auth_service_1 = require("./auth.service");
const auth_controller_1 = require("./auth.controller");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
const csrf_guard_1 = require("./guards/csrf.guard");
const rules_guard_1 = require("./guards/rules.guard");
const rate_limit_interceptor_1 = require("./interceptors/rate-limit.interceptor");
const login_rate_limit_interceptor_1 = require("./interceptors/login-rate-limit.interceptor");
const token_cleanup_job_1 = require("./jobs/token-cleanup.job");
const device_cleanup_job_1 = require("./jobs/device-cleanup.job");
const security_alerts_service_1 = require("./security-alerts.service");
const account_block_module_1 = require("./account-block.module");
const refresh_token_entity_1 = require("./refresh-token.entity");
const trusted_device_entity_1 = require("./trusted-device.entity");
const blacklisted_device_entity_1 = require("./blacklisted-device.entity");
const company_entity_1 = require("../administration/company/company.entity");
const user_entity_1 = require("../administration/users/user.entity");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            jwt_1.JwtModule.register({}),
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
            users_module_1.UsersModule,
            roles_module_1.RolesModule,
            redis_module_1.RedisModule,
            mail_module_1.MailModule,
            account_block_module_1.AccountBlockModule,
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                refresh_token_entity_1.RefreshToken,
                trusted_device_entity_1.TrustedDevice,
                blacklisted_device_entity_1.BlacklistedDevice,
                company_entity_1.Company,
            ]),
        ],
        controllers: [auth_controller_1.AuthController],
        providers: [
            auth_service_1.AuthService,
            jwt_strategy_1.JwtStrategy,
            csrf_guard_1.CsrfGuard,
            rules_guard_1.RulesGuard,
            rate_limit_interceptor_1.RateLimitInterceptor,
            login_rate_limit_interceptor_1.LoginRateLimitInterceptor,
            token_cleanup_job_1.TokenCleanupJob,
            device_cleanup_job_1.DeviceCleanupJob,
            security_alerts_service_1.SecurityAlertsService,
        ],
        exports: [auth_service_1.AuthService],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map