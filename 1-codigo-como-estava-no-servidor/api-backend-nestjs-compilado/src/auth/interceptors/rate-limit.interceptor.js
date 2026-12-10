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
exports.RateLimitInterceptor = void 0;
const common_1 = require("@nestjs/common");
const nestjs_i18n_1 = require("nestjs-i18n");
const redis_service_1 = require("../../_common/redis/redis.service");
const node_crypto_1 = require("node:crypto");
let RateLimitInterceptor = class RateLimitInterceptor {
    constructor(i18n, redis) {
        this.i18n = i18n;
        this.redis = redis;
        this.WINDOW_MS = 60 * 1000;
        this.MAX_REQUESTS = 5;
    }
    async intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        if (request.path === '/auth/refresh' && request.method === 'POST') {
            const lang = nestjs_i18n_1.I18nContext.current()?.lang;
            const raw = this.getKey(request);
            const key = (0, node_crypto_1.createHash)('sha256').update(raw).digest('hex');
            const counterKey = `rl:refresh:cnt:${key}`;
            const windowSec = Math.ceil(this.WINDOW_MS / 1000);
            try {
                const count = await this.redis.incrWithTTL(counterKey, windowSec);
                if (count > this.MAX_REQUESTS) {
                    const message = await this.i18n.translate('auth.rate_limit_exceeded', { lang });
                    throw new common_1.HttpException(message, common_1.HttpStatus.TOO_MANY_REQUESTS);
                }
            }
            catch {
            }
        }
        return next.handle();
    }
    getKey(request) {
        const ip = (request.ips?.[0] ?? request.ip) ||
            request.connection.remoteAddress ||
            'unknown';
        const userAgent = request.headers['user-agent'] || 'unknown';
        return `refresh:${ip}:${userAgent}`;
    }
};
exports.RateLimitInterceptor = RateLimitInterceptor;
exports.RateLimitInterceptor = RateLimitInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_i18n_1.I18nService,
        redis_service_1.RedisService])
], RateLimitInterceptor);
//# sourceMappingURL=rate-limit.interceptor.js.map