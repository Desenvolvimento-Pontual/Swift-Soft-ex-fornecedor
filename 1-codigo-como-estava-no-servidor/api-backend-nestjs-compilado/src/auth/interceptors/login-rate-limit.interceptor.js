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
exports.LoginRateLimitInterceptor = void 0;
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
const nestjs_i18n_1 = require("nestjs-i18n");
const redis_service_1 = require("../../_common/redis/redis.service");
const security_alerts_service_1 = require("../security-alerts.service");
const node_crypto_1 = require("node:crypto");
const ip_util_1 = require("../utils/ip.util");
let LoginRateLimitInterceptor = class LoginRateLimitInterceptor {
    constructor(i18n, redis, alerts) {
        this.i18n = i18n;
        this.redis = redis;
        this.alerts = alerts;
        this.WINDOW_MS = 15 * 60 * 1000;
        this.MAX_ATTEMPTS_IP = 5;
        this.MAX_ATTEMPTS_EMAIL = 5;
        this.LOCK_DURATION_MS = 10 * 60 * 1000;
    }
    intercept(context, next) {
        const req = context.switchToHttp().getRequest();
        if (!(req.path === '/auth/login' && req.method === 'POST')) {
            return next.handle();
        }
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const emailPlain = (req.body?.email ?? '').toLowerCase();
        const ipKeyHash = this.hashKey(this.getIpKey(req));
        const emailKeyHash = emailPlain
            ? this.hashKey(`login:email:${emailPlain}`)
            : undefined;
        return (0, rxjs_1.from)(this.precheckLocks(lang, ipKeyHash, emailKeyHash)).pipe((0, operators_1.switchMap)(() => next.handle()), (0, operators_1.catchError)((err) => (0, rxjs_1.from)(this.handleLoginError(err, lang, ipKeyHash, req, emailKeyHash, emailPlain))), (0, operators_1.switchMap)(async (result) => {
            await this.handleLoginSuccess(ipKeyHash, emailKeyHash);
            return result;
        }));
    }
    hashKey(s) {
        return (0, node_crypto_1.createHash)('sha256').update(s).digest('hex');
    }
    getIpKey(request) {
        const ip = (request.ips?.[0] ?? request.ip) ||
            request.connection.remoteAddress ||
            'unknown';
        const userAgent = request.headers['user-agent'] || 'unknown';
        return `login:ip:${ip}:${userAgent}`;
    }
    async precheckLocks(lang, ipKeyHash, emailKeyHash) {
        const [ttlEmail, ttlIp] = await Promise.all([
            emailKeyHash
                ? this.redis.ttl(`rl:login:lock:${emailKeyHash}`)
                : Promise.resolve(0),
            this.redis.ttl(`rl:login:lock:${ipKeyHash}`),
        ]);
        const ttl = Math.max(ttlEmail, ttlIp);
        if (ttl > 0) {
            const minutes = Math.max(1, Math.ceil(ttl / 60));
            const message = await this.i18n.translate('auth.login_locked', {
                lang,
                args: { minutes },
            });
            throw new common_1.HttpException(message, common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
    }
    async handleLoginError(err, lang, ipKeyHash, req, emailKeyHash, emailPlain) {
        if (!(err instanceof common_1.UnauthorizedException)) {
            throw err;
        }
        const windowSec = Math.ceil(this.WINDOW_MS / 1000);
        const lockSec = Math.ceil(this.LOCK_DURATION_MS / 1000);
        const keysToProcess = [
            {
                cnt: `rl:login:cnt:${ipKeyHash}`,
                lock: `rl:login:lock:${ipKeyHash}`,
                max: this.MAX_ATTEMPTS_IP,
            },
        ];
        if (emailKeyHash) {
            keysToProcess.push({
                cnt: `rl:login:cnt:${emailKeyHash}`,
                lock: `rl:login:lock:${emailKeyHash}`,
                max: this.MAX_ATTEMPTS_EMAIL,
            });
        }
        let lockedNow = false;
        let lockedByEmail = false;
        let warningMessage = '';
        try {
            for (const k of keysToProcess) {
                const current = await this.redis.incrWithTTL(k.cnt, windowSec);
                if (current >= 3 && current < k.max) {
                    const remaining = k.max - current;
                    warningMessage = await this.i18n.translate('auth.login_warning', {
                        lang,
                        args: { remaining },
                    });
                }
                if (current >= k.max) {
                    const isIpKey = k.lock.includes(':ip:');
                    if (isIpKey && emailKeyHash) {
                        continue;
                    }
                    await this.redis.set(k.lock, '1', lockSec);
                    lockedNow = true;
                    if (!isIpKey)
                        lockedByEmail = true;
                }
            }
        }
        catch {
        }
        if (lockedNow) {
            if (lockedByEmail && emailKeyHash && emailPlain) {
                const mailDedupeKey = `rl:login:mailsent:${emailKeyHash}`;
                const alreadySent = await this.redis.get(mailDedupeKey);
                if (!alreadySent) {
                    try {
                        const ip = (req?.ips?.[0] ?? req?.ip) ||
                            req?.connection.remoteAddress ||
                            'unknown';
                        const ua = req?.headers['user-agent'] || 'unknown';
                        const subnet = (0, ip_util_1.ipToSubnet)(ip);
                        await this.alerts.sendLoginUnlock(emailPlain, emailKeyHash, ipKeyHash, subnet, ua);
                    }
                    catch {
                    }
                    await this.redis.set(mailDedupeKey, '1', lockSec);
                }
            }
            const minutes = Math.max(1, Math.ceil(lockSec / 60));
            const message = await this.i18n.translate('auth.login_locked', {
                lang,
                args: { minutes },
            });
            throw new common_1.HttpException(message, common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
        if (warningMessage) {
            const originalMessage = err.message;
            const combinedMessage = `${originalMessage}. ${warningMessage}`;
            throw new common_1.UnauthorizedException(combinedMessage);
        }
        throw err;
    }
    async handleLoginSuccess(ipKeyHash, emailKeyHash) {
        try {
            const keysToClear = [
                `rl:login:cnt:${ipKeyHash}`,
                `rl:login:lock:${ipKeyHash}`,
            ];
            if (emailKeyHash) {
                keysToClear.push(`rl:login:cnt:${emailKeyHash}`, `rl:login:lock:${emailKeyHash}`, `rl:login:mailsent:${emailKeyHash}`);
            }
            await Promise.all(keysToClear.map((k) => this.redis.del(k)));
        }
        catch {
        }
    }
};
exports.LoginRateLimitInterceptor = LoginRateLimitInterceptor;
exports.LoginRateLimitInterceptor = LoginRateLimitInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [nestjs_i18n_1.I18nService,
        redis_service_1.RedisService,
        security_alerts_service_1.SecurityAlertsService])
], LoginRateLimitInterceptor);
//# sourceMappingURL=login-rate-limit.interceptor.js.map