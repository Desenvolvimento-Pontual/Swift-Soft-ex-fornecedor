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
var RulesGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RulesGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const nestjs_i18n_1 = require("nestjs-i18n");
const redis_service_1 = require("../../_common/redis/redis.service");
const roles_service_1 = require("../../administration/roles/roles.service");
const rule_decorator_1 = require("../decorators/rule.decorator");
const SUPER_RULE = process.env.SUPER_RULE;
let RulesGuard = RulesGuard_1 = class RulesGuard {
    constructor(reflector, i18n, redis, rolesService) {
        this.reflector = reflector;
        this.i18n = i18n;
        this.redis = redis;
        this.rolesService = rolesService;
        this.logger = new common_1.Logger(RulesGuard_1.name);
    }
    async canActivate(ctx) {
        const req = ctx.switchToHttp().getRequest();
        const user = req.user;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const meta = this.reflector.get(rule_decorator_1.RULES_META, ctx.getHandler());
        if (!meta || !meta.rules?.length)
            return true;
        if (!user?.userId) {
            throw new common_1.ForbiddenException(await this.i18n.translate('auth.unauthorized', { lang }));
        }
        const userRules = await this.rolesService.getUserRules(user.userId);
        if (SUPER_RULE && userRules?.includes(SUPER_RULE)) {
            return true;
        }
        const needed = meta.rules;
        const hasAll = needed.every((n) => userRules.includes(n));
        const hasAny = needed.some((n) => userRules.includes(n));
        const ok = meta.match === 'all' ? hasAll : hasAny;
        if (!ok) {
            const requiredPermissions = meta.match === 'all' ? needed.join(' E ') : needed.join(' OU ');
            this.logger.warn(JSON.stringify({
                event: 'insufficient_permissions',
                userId: user.userId,
                userEmail: user.email,
                userPermissions: userRules,
                requiredPermissions,
                matchType: meta.match,
                endpoint: `${req.method} ${req.path}`,
                timestamp: new Date().toISOString(),
            }));
            throw new common_1.ForbiddenException(await this.i18n.translate('auth.insufficient_permissions', { lang }));
        }
        return true;
    }
};
exports.RulesGuard = RulesGuard;
exports.RulesGuard = RulesGuard = RulesGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        nestjs_i18n_1.I18nService,
        redis_service_1.RedisService,
        roles_service_1.RolesService])
], RulesGuard);
//# sourceMappingURL=rules.guard.js.map