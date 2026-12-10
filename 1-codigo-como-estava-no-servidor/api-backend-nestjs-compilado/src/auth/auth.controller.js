"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const auth_schema_1 = require("./auth.schema");
const jwt_auth_guard_1 = require("./guards/jwt-auth.guard");
const csrf_guard_1 = require("./guards/csrf.guard");
const rule_decorator_1 = require("./decorators/rule.decorator");
const rate_limit_interceptor_1 = require("./interceptors/rate-limit.interceptor");
const login_rate_limit_interceptor_1 = require("./interceptors/login-rate-limit.interceptor");
const nestjs_i18n_1 = require("nestjs-i18n");
const ttl_parser_1 = require("./utils/ttl-parser");
const security_alerts_service_1 = require("./security-alerts.service");
const account_block_service_1 = require("./account-block.service");
const redis_service_1 = require("../_common/redis/redis.service");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const company_entity_1 = require("../administration/company/company.entity");
const trusted_device_entity_1 = require("./trusted-device.entity");
const blacklisted_device_entity_1 = require("./blacklisted-device.entity");
const user_entity_1 = require("../administration/users/user.entity");
const devices_schema_1 = require("./devices.schema");
const common_2 = require("@nestjs/common");
const crypto = __importStar(require("node:crypto"));
const jwt_1 = require("@nestjs/jwt");
const ip_util_1 = require("./utils/ip.util");
const user_decorator_1 = require("../_common/decorators/user.decorator");
const bcrypt = __importStar(require("bcryptjs"));
const users_service_1 = require("../administration/users/users.service");
const roles_service_1 = require("../administration/roles/roles.service");
const blocks_schema_1 = require("./blocks.schema");
let AuthController = class AuthController {
    constructor(auth, i18n, alerts, blocks, redis, companies, trustedRepo, blackRepo, usersRepo, jwtService, usersService, rolesService) {
        this.auth = auth;
        this.i18n = i18n;
        this.alerts = alerts;
        this.blocks = blocks;
        this.redis = redis;
        this.companies = companies;
        this.trustedRepo = trustedRepo;
        this.blackRepo = blackRepo;
        this.usersRepo = usersRepo;
        this.jwtService = jwtService;
        this.usersService = usersService;
        this.rolesService = rolesService;
    }
    async login(body, req, res) {
        const { email, password } = body;
        const reqId = crypto.randomUUID();
        const ip = (req.ips?.[0] ?? req.ip) || req.connection.remoteAddress || 'unknown';
        const ua = req.headers['user-agent'] || '';
        const result = await this.auth.login(email, password, reqId, ip, ua);
        const ttl = process.env.REFRESH_TOKEN_TTL ?? '7d';
        const cookieBase = {
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
            path: '/auth/refresh',
            maxAge: (0, ttl_parser_1.parseTTL)(ttl),
        };
        if (result.data.refreshToken) {
            res.cookie('rt', result.data.refreshToken, cookieBase);
        }
        const decodedToken = this.jwtService.decode(result.data.accessToken);
        const now = Math.floor(Date.now() / 1000);
        const exp = decodedToken?.exp || 0;
        const remainingSeconds = Math.max(0, exp - now);
        const hours = Math.floor(remainingSeconds / 3600);
        const minutes = Math.floor((remainingSeconds % 3600) / 60);
        const seconds = remainingSeconds % 60;
        const userId = result.data.user.id;
        const { data: userSafe } = await this.usersService.findOneDynamic(userId);
        const companyId = userSafe?.role?.companyId ??
            userSafe?.companyId ??
            null;
        const [company, rules] = await Promise.all([
            companyId
                ? this.companies.findOne({
                    where: { id: companyId, deletedAt: null },
                    select: {
                        id: true,
                        name: true,
                        tradeName: true,
                        website: true,
                    },
                })
                : Promise.resolve(null),
            this.rolesService.getUserRules(userId),
        ]);
        return {
            serviceToken: result.data.accessToken,
            user: {
                ...userSafe,
                company,
                rules,
            },
            expiresIn: {
                hours,
                minutes,
                seconds,
            },
        };
    }
    async refresh(req, res) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const providedRt = req.cookies?.rt;
        if (!providedRt) {
            throw new common_2.UnauthorizedException(await this.i18n.translate('auth.missing_refresh', { lang }));
        }
        const reqId = crypto.randomUUID();
        const ip = (req.ips?.[0] ?? req.ip) || req.connection.remoteAddress || 'unknown';
        const ua = req.headers['user-agent'] || '';
        const result = await this.auth.refresh(providedRt, reqId, ip, ua);
        const ttl = process.env.REFRESH_TOKEN_TTL ?? '7d';
        const cookieBase = {
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
            path: '/auth/refresh',
            maxAge: (0, ttl_parser_1.parseTTL)(ttl),
        };
        if (result.data.refreshToken) {
            res.cookie('rt', result.data.refreshToken, cookieBase);
            delete result.data.refreshToken;
        }
        return result;
    }
    async logout(req, res) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const providedRt = req.cookies?.rt;
        const reqId = crypto.randomUUID();
        const ip = (req.ips?.[0] ?? req.ip) || req.connection.remoteAddress || 'unknown';
        await this.auth.logout(req.user.userId, providedRt, reqId, ip);
        res.clearCookie('rt', {
            path: '/auth/refresh',
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
        });
        return { message: await this.i18n.translate('auth.logged_out', { lang }) };
    }
    async me(userId, req) {
        const { data: meSafe } = await this.usersService.findOneDynamic(userId);
        const companyId = meSafe?.role?.companyId ?? meSafe?.companyId ?? null;
        const [company, rules] = await Promise.all([
            companyId
                ? this.companies.findOne({
                    where: { id: companyId, deletedAt: null },
                    select: {
                        id: true,
                        name: true,
                        tradeName: true,
                        website: true,
                    },
                })
                : Promise.resolve(null),
            this.rolesService.getUserRules(userId),
        ]);
        const now = Math.floor(Date.now() / 1000);
        const exp = req.user.exp;
        const remainingSeconds = Math.max(0, exp - now);
        const hours = Math.floor(remainingSeconds / 3600);
        const minutes = Math.floor((remainingSeconds % 3600) / 60);
        const seconds = remainingSeconds % 60;
        return {
            data: {
                ...meSafe,
                company,
                rules,
            },
            expiresIn: { hours, minutes, seconds },
        };
    }
    async unlockApi(body) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        try {
            const ok = await this.alerts.unlockLogin(body.token);
            const message = ok
                ? await this.i18n.translate('devices.unlock.success', { lang })
                : await this.i18n.translate('devices.unlock.invalid_token', { lang });
            return {
                success: ok,
                message,
            };
        }
        catch (error) {
            const errorMessage = await this.i18n.translate('devices.unlock.error', {
                lang,
            });
            throw new common_2.UnauthorizedException(error.message || errorMessage);
        }
    }
    async verifyApi(body) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        try {
            const ok = await this.alerts.verifyEmail(body.token);
            const message = ok
                ? await this.i18n.translate('devices.verify.success', { lang })
                : await this.i18n.translate('devices.verify.invalid_token', { lang });
            return {
                success: ok,
                message,
            };
        }
        catch (error) {
            const errorMessage = await this.i18n.translate('devices.verify.error', {
                lang,
            });
            throw new common_2.UnauthorizedException(error.message || errorMessage);
        }
    }
    async approveDeviceApi(body) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        try {
            const ok = await this.alerts.approveDevice(body.token);
            const message = ok
                ? await this.i18n.translate('devices.approve.success', { lang })
                : await this.i18n.translate('devices.approve.invalid_token', { lang });
            return {
                success: ok,
                message,
            };
        }
        catch (error) {
            const errorMessage = await this.i18n.translate('devices.approve.error', {
                lang,
            });
            throw new common_2.UnauthorizedException(error.message || errorMessage);
        }
    }
    async resendApprove(body, req) {
        if (process.env.NODE_ENV === 'production') {
            throw new common_2.ForbiddenException('Endpoint não disponível em produção');
        }
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const ip = (req.ips?.[0] ?? req.ip) || req.connection.remoteAddress || 'unknown';
        const ua = req.headers['user-agent'] || 'unknown';
        const rlKey = `rl:resenddev:${ip}:${ua}`;
        try {
            const count = await this.redis.incrWithTTL(rlKey, 15 * 60);
            if (count > 5) {
                const message = await this.i18n.translate('auth.rate_limit_exceeded', {
                    lang,
                });
                throw new common_2.HttpException(message, common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
        }
        catch { }
        const email = (body.email || '').toLowerCase().trim();
        if (!email)
            throw new common_1.BadRequestException('Email é obrigatório');
        const user = await this.usersRepo.findOne({
            where: { email, deletedAt: null },
            select: { id: true, email: true },
        });
        if (!user) {
            return { message: 'Se o e-mail existir, enviaremos novamente.' };
        }
        const subnet = (0, ip_util_1.ipToSubnet)(ip);
        const devHash = (0, ip_util_1.deviceHash)(subnet, ua);
        await this.redis.del(`deviceapprove:mailsent:${user.id}:${devHash}`);
        const sent = await this.alerts.sendNewDeviceApproval(user.id, user.email, subnet, ua);
        return {
            message: 'Reenvio solicitado. Verifique sua caixa de entrada (e Spam).',
            debug: sent,
        };
    }
    async testEmailConfig() {
        if (process.env.NODE_ENV === 'production') {
            throw new common_2.ForbiddenException('Endpoint não disponível em produção');
        }
        return {
            smtp: {
                host: process.env.SMTP_HOST,
                port: process.env.SMTP_PORT,
                secure: process.env.SMTP_SECURE,
                user: process.env.SMTP_USER ? '***CONFIGURADO***' : 'NÃO CONFIGURADO',
                pass: process.env.SMTP_PASS ? '***CONFIGURADO***' : 'NÃO CONFIGURADO',
            },
            mail: {
                from: process.env.MAIL_FROM,
            },
            app: {
                webUrl: process.env.APP_WEB_URL,
            },
        };
    }
    async clearEmailDedupe(email) {
        if (process.env.NODE_ENV === 'production') {
            throw new common_2.ForbiddenException('Endpoint não disponível em produção');
        }
        if (!email) {
            return { error: 'Email é obrigatório' };
        }
        const user = await this.usersRepo.findOne({
            where: { email: email.toLowerCase(), deletedAt: null },
            select: { id: true, email: true },
        });
        if (!user) {
            return { error: 'Usuário não encontrado' };
        }
        const dedupeKey = `pwdreset:mailsent:${user.id}`;
        await this.redis.del(dedupeKey);
        return {
            success: true,
            message: `Dedupe removido para usuário ${user.id}`,
            email: user.email,
        };
    }
    async checkToken(body) {
        try {
            let payload;
            switch (body.type) {
                case 'verify':
                    payload = await this.jwtService.verifyAsync(body.token, {
                        secret: process.env.EMAIL_TOKEN_SECRET,
                    });
                    if (payload.typ !== 'email_verify')
                        throw new Error('invalid type');
                    break;
                case 'unlock':
                    payload = await this.jwtService.verifyAsync(body.token, {
                        secret: process.env.EMAIL_TOKEN_SECRET,
                    });
                    if (payload.typ !== 'login_unlock')
                        throw new Error('invalid type');
                    break;
                case 'approve':
                    payload = await this.jwtService.verifyAsync(body.token, {
                        secret: process.env.EMAIL_TOKEN_SECRET,
                    });
                    if (payload.typ !== 'device_approve')
                        throw new Error('invalid type');
                    break;
                case 'reject':
                    payload = await this.jwtService.verifyAsync(body.token, {
                        secret: process.env.EMAIL_TOKEN_SECRET,
                    });
                    if (payload.typ !== 'device_reject')
                        throw new Error('invalid type');
                    break;
                case 'report':
                    payload = await this.jwtService.verifyAsync(body.token, {
                        secret: process.env.EMAIL_TOKEN_SECRET,
                    });
                    if (payload.typ !== 'login_report')
                        throw new Error('invalid type');
                    break;
                case 'reset':
                    payload = await this.jwtService.verifyAsync(body.token, {
                        secret: process.env.PASSWORD_RESET_SECRET ||
                            process.env.EMAIL_TOKEN_SECRET,
                    });
                    if (payload.typ !== 'pwd_reset')
                        throw new Error('invalid type');
                    break;
                default:
                    return { valid: false, reason: 'invalid type' };
            }
            let usedKey;
            switch (body.type) {
                case 'verify':
                    usedKey = `verify:jti:${payload.jti}`;
                    break;
                case 'unlock':
                    usedKey = `unlock:jti:${payload.jti}`;
                    break;
                case 'approve':
                    usedKey = `deviceapprove:jti:${payload.jti}`;
                    break;
                case 'reject':
                    usedKey = `devreject:jti:${payload.jti}`;
                    break;
                case 'report':
                    usedKey = `loginreport:jti:${payload.jti}`;
                    break;
                case 'reset':
                    usedKey = `pwdreset:jti:${payload.jti}`;
                    break;
            }
            const isUsed = await this.redis.get(usedKey);
            return {
                valid: !isUsed,
                reason: isUsed ? 'used' : undefined,
            };
        }
        catch (error) {
            if (error.name === 'TokenExpiredError') {
                return { valid: false, reason: 'expired' };
            }
            return { valid: false, reason: 'invalid' };
        }
    }
    async forgotPassword(body, req) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const ip = (req.ips?.[0] ?? req.ip) || req.connection.remoteAddress || 'unknown';
        const ua = req.headers['user-agent'] || 'unknown';
        const rawKey = `rl:pwdreset:${ip}:${ua}`;
        const ttlSec = 15 * 60;
        try {
            const count = await this.redis.incrWithTTL(rawKey, ttlSec);
            if (count > 5) {
                const message = await this.i18n.translate('auth.rate_limit_exceeded', {
                    lang,
                });
                throw new common_2.HttpException(message, common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
        }
        catch {
        }
        try {
            const subnet = (0, ip_util_1.ipToSubnet)(ip);
            const devHash = (0, ip_util_1.deviceHash)(subnet, ua);
            const userForReset = await this.usersRepo.findOne({
                where: { email: body.email.toLowerCase(), deletedAt: null },
                select: { id: true },
            });
            if (userForReset) {
                const isBlocked = await this.blackRepo.findOne({
                    where: {
                        userId: userForReset.id,
                        deviceHash: devHash,
                        deletedAt: null,
                    },
                    select: { id: true },
                });
                if (isBlocked) {
                    if (process.env.PWDRESET_BLOCKSTRATEGY !== 'forbid') {
                        return {
                            message: await this.i18n.translate('auth.password_reset_email_sent', { lang }),
                        };
                    }
                    throw new common_2.ForbiddenException(await this.i18n.translate('auth.device_blocked', { lang }));
                }
            }
        }
        catch {
        }
        await this.alerts.sendPasswordReset(body.email);
        return {
            message: await this.i18n.translate('auth.password_reset_email_sent', {
                lang,
            }),
        };
    }
    async resetPassword(body, req) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const ip = (req.ips?.[0] ?? req.ip) || req.connection.remoteAddress || 'unknown';
        const ua = req.headers['user-agent'] || 'unknown';
        const rlKey = `rl:pwdapply:${ip}:${ua}`;
        try {
            const count = await this.redis.incrWithTTL(rlKey, 60);
            if (count > 10) {
                const message = await this.i18n.translate('auth.rate_limit_exceeded', {
                    lang,
                });
                throw new common_2.HttpException(message, common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
        }
        catch { }
        try {
            const payload = await this.jwtService.verifyAsync(body.token, {
                secret: process.env.PASSWORD_RESET_SECRET || process.env.EMAIL_TOKEN_SECRET,
            });
            if (payload?.typ === 'pwd_reset' && payload?.uid) {
                const subnet = (0, ip_util_1.ipToSubnet)(ip);
                const devHash = (0, ip_util_1.deviceHash)(subnet, ua);
                const isBlocked = await this.blackRepo.findOne({
                    where: {
                        userId: payload.uid,
                        deviceHash: devHash,
                        deletedAt: null,
                    },
                    select: { id: true },
                });
                if (isBlocked) {
                    throw new common_2.ForbiddenException(await this.i18n.translate('auth.device_blocked', { lang }));
                }
            }
        }
        catch {
        }
        try {
            await this.alerts.resetPassword(body.token, body.password);
            return {
                message: await this.i18n.translate('auth.password_reset_success', {
                    lang,
                }),
            };
        }
        catch {
            throw new common_2.UnauthorizedException(await this.i18n.translate('auth.password_reset_invalid', { lang }));
        }
    }
    async rejectDeviceApi(body) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        try {
            const ok = await this.alerts.rejectDevice(body.token);
            const message = ok
                ? await this.i18n.translate('devices.reject.success', { lang })
                : await this.i18n.translate('devices.reject.invalid_token', { lang });
            return {
                success: ok,
                message,
            };
        }
        catch (error) {
            const errorMessage = await this.i18n.translate('devices.reject.error', {
                lang,
            });
            throw new common_2.UnauthorizedException(error.message || errorMessage);
        }
    }
    async listWhitelist(req, q) {
        const userId = req.user.userId;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const skip = (q.page - 1) * q.limit;
        const qb = this.trustedRepo
            .createQueryBuilder('t')
            .where('t.user_id = :uid', { uid: userId })
            .andWhere('t.deleted_at IS NULL');
        if (q.search) {
            qb.andWhere('(t.user_agent ILIKE :s OR t.ip_subnet ILIKE :s)', {
                s: `%${q.search}%`,
            });
        }
        qb.orderBy(`t.${q.sortBy}`, q.sortOrder.toUpperCase())
            .skip(skip)
            .take(q.limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / q.limit);
        const message = rows.length > 0
            ? await this.i18n.translate('devices.whitelist.listed', { lang })
            : await this.i18n.translate('devices.whitelist.empty', { lang });
        return {
            message,
            data: rows,
            pagination: {
                page: q.page,
                limit: q.limit,
                total,
                totalPages,
                hasNextPage: q.page < totalPages,
                hasPreviousPage: q.page > 1,
            },
        };
    }
    async listBlacklist(req, q) {
        const userId = req.user.userId;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const skip = (q.page - 1) * q.limit;
        const qb = this.blackRepo
            .createQueryBuilder('b')
            .where('b.user_id = :uid', { uid: userId })
            .andWhere('b.deleted_at IS NULL');
        if (q.search) {
            qb.andWhere('(b.user_agent ILIKE :s OR b.ip_subnet ILIKE :s)', {
                s: `%${q.search}%`,
            });
        }
        qb.orderBy(`b.${q.sortBy}`, q.sortOrder.toUpperCase())
            .skip(skip)
            .take(q.limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / q.limit);
        const message = rows.length > 0
            ? await this.i18n.translate('devices.blacklist.listed', { lang })
            : await this.i18n.translate('devices.blacklist.empty', { lang });
        return {
            message,
            data: rows,
            pagination: {
                page: q.page,
                limit: q.limit,
                total,
                totalPages,
                hasNextPage: q.page < totalPages,
                hasPreviousPage: q.page > 1,
            },
        };
    }
    async listWhitelistHistory(req, q) {
        const userId = req.user.userId;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const skip = (q.page - 1) * q.limit;
        const qb = this.trustedRepo
            .createQueryBuilder('t')
            .where('t.user_id = :uid', { uid: userId });
        if (q.search) {
            qb.andWhere('(t.user_agent ILIKE :s OR t.ip_subnet ILIKE :s)', {
                s: `%${q.search}%`,
            });
        }
        qb.orderBy(`t.${q.sortBy}`, q.sortOrder.toUpperCase())
            .skip(skip)
            .take(q.limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / q.limit);
        const message = rows.length > 0
            ? await this.i18n.translate('devices.whitelist.history_listed', {
                lang,
            })
            : await this.i18n.translate('devices.whitelist.history_empty', {
                lang,
            });
        return {
            message,
            data: rows,
            pagination: {
                page: q.page,
                limit: q.limit,
                total,
                totalPages,
                hasNextPage: q.page < totalPages,
                hasPreviousPage: q.page > 1,
            },
        };
    }
    async listBlacklistHistory(req, q) {
        const userId = req.user.userId;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const skip = (q.page - 1) * q.limit;
        const qb = this.blackRepo
            .createQueryBuilder('b')
            .where('b.user_id = :uid', { uid: userId });
        if (q.search) {
            qb.andWhere('(b.user_agent ILIKE :s OR b.ip_subnet ILIKE :s)', {
                s: `%${q.search}%`,
            });
        }
        qb.orderBy(`b.${q.sortBy}`, q.sortOrder.toUpperCase())
            .skip(skip)
            .take(q.limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / q.limit);
        const message = rows.length > 0
            ? await this.i18n.translate('devices.blacklist.history_listed', {
                lang,
            })
            : await this.i18n.translate('devices.blacklist.history_empty', {
                lang,
            });
        return {
            message,
            data: rows,
            pagination: {
                page: q.page,
                limit: q.limit,
                total,
                totalPages,
                hasNextPage: q.page < totalPages,
                hasPreviousPage: q.page > 1,
            },
        };
    }
    async removeWhitelist(req, id) {
        const userId = req.user.userId;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        await this.trustedRepo.update({ id, userId, deletedAt: null }, { deletedAt: () => 'NOW()' });
        const message = await this.i18n.translate('devices.whitelist.removed', {
            lang,
        });
        return { message, ok: true };
    }
    async removeBlacklist(req, id) {
        const userId = req.user.userId;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        await this.blackRepo.update({ id, userId, deletedAt: null }, { deletedAt: () => 'NOW()' });
        const message = await this.i18n.translate('devices.blacklist.removed', {
            lang,
        });
        return { message, ok: true };
    }
    async restoreWhitelist(req, id) {
        const userId = req.user.userId;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        await this.trustedRepo.update({ id, userId, deletedAt: (0, typeorm_2.Not)((0, typeorm_2.IsNull)()) }, { deletedAt: null });
        const message = await this.i18n.translate('devices.whitelist.restored', {
            lang,
        });
        return { message, ok: true };
    }
    async restoreBlacklist(req, id) {
        const userId = req.user.userId;
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        await this.blackRepo.update({ id, userId, deletedAt: (0, typeorm_2.Not)((0, typeorm_2.IsNull)()) }, { deletedAt: null });
        const message = await this.i18n.translate('devices.blacklist.restored', {
            lang,
        });
        return { message, ok: true };
    }
    async reportLoginApi(body) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        try {
            const ok = await this.alerts.reportSuspiciousLogin(body.token);
            const message = ok
                ? await this.i18n.translate('devices.report.success', { lang })
                : await this.i18n.translate('devices.report.invalid_token', { lang });
            return {
                success: ok,
                message,
            };
        }
        catch (error) {
            const errorMessage = await this.i18n.translate('devices.report.error', {
                lang,
            });
            throw new common_2.UnauthorizedException(error.message || errorMessage);
        }
    }
    async changePassword(userId, body, req, res) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        try {
            const count = await this.redis.incrWithTTL(`rl:chpwd:user:${userId}`, 10 * 60);
            if (count > 5) {
                const message = await this.i18n.translate('auth.rate_limit_exceeded', {
                    lang,
                });
                throw new common_2.HttpException(message, common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
        }
        catch { }
        const row = await this.usersRepo.findOne({
            where: { id: userId, deletedAt: null },
            select: { password: true },
        });
        if (!row) {
            throw new common_2.UnauthorizedException(await this.i18n.translate('auth.user_not_found_or_deleted', { lang }));
        }
        const ok = await bcrypt.compare(body.currentPassword, row.password);
        if (!ok) {
            throw new common_1.BadRequestException((await this.i18n.translate('auth.invalid_credentials', { lang })) ||
                'Senha atual incorreta');
        }
        const hash = await bcrypt.hash(body.newPassword, 12);
        await this.usersRepo
            .createQueryBuilder()
            .update(user_entity_1.User)
            .set({
            password: hash,
            tokenVersion: () => `"token_version" + 1`,
        })
            .where({ id: userId })
            .execute();
        await this.auth.logout(userId);
        res.clearCookie('rt', {
            path: '/auth/refresh',
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
        });
        return {
            message: await this.i18n.translate('auth.password_changed', { lang }),
        };
    }
    async updateMe(userId, currentEmail, body, req, res) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        try {
            const count = await this.redis.incrWithTTL(`rl:meupd:user:${userId}`, 10 * 60);
            if (count > 10) {
                const message = await this.i18n.translate('auth.rate_limit_exceeded', {
                    lang,
                });
                throw new common_2.HttpException(message, common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
        }
        catch { }
        const updateData = {};
        if (typeof body.name !== 'undefined')
            updateData.name = body.name;
        if (typeof body.phone !== 'undefined')
            updateData.phone = body.phone;
        if (typeof body.cpf !== 'undefined')
            updateData.cpf = body.cpf ?? null;
        if (typeof body.cnpj !== 'undefined')
            updateData.cnpj = body.cnpj ?? null;
        if (typeof body.birthdate !== 'undefined')
            updateData.birthdate = body.birthdate ?? null;
        if (typeof body.postalCode !== 'undefined')
            updateData.postalCode = body.postalCode ?? null;
        if (typeof body.address !== 'undefined')
            updateData.address = body.address ?? null;
        if (typeof body.addressState !== 'undefined')
            updateData.addressState = body.addressState ?? null;
        if (typeof body.addressCity !== 'undefined')
            updateData.addressCity = body.addressCity ?? null;
        if (typeof body.addressNeighborhood !== 'undefined')
            updateData.addressNeighborhood = body.addressNeighborhood ?? null;
        if (typeof body.service !== 'undefined')
            updateData.service = body.service ?? null;
        let emailChanged = false;
        if (typeof body.email !== 'undefined') {
            const normalized = body.email.toLowerCase().trim();
            if (normalized !== (currentEmail || '').toLowerCase()) {
                if (!body.currentPassword) {
                    throw new common_1.BadRequestException(await this.i18n.translate('validation.password.required', { lang }));
                }
                const row = await this.usersRepo.findOne({
                    where: { id: userId, deletedAt: null },
                    select: { password: true },
                });
                if (!row ||
                    !(await bcrypt.compare(body.currentPassword, row.password))) {
                    throw new common_1.BadRequestException((await this.i18n.translate('auth.invalid_credentials', { lang })) ||
                        'Senha atual incorreta');
                }
                updateData.email = normalized;
                emailChanged = true;
            }
        }
        const sanitized = await this.usersService.sanitizeUpdatePayload(updateData, userId);
        await this.usersService.updateDynamic(userId, sanitized, {
            requesterId: userId,
        });
        if (emailChanged && body.email) {
            const ip = (req.ips?.[0] ?? req.ip) || req.connection.remoteAddress || 'unknown';
            const ua = req.headers['user-agent'] || '';
            const subnet = (0, ip_util_1.ipToSubnet)(ip);
            await this.alerts.sendEmailVerification(userId, body.email, subnet, ua);
            res.clearCookie('rt', {
                path: '/auth/refresh',
                httpOnly: true,
                sameSite: 'strict',
                secure: process.env.NODE_ENV === 'production',
            });
        }
        const { data: meSafe } = await this.usersService.findOneDynamic(userId);
        return {
            message: await this.i18n.translate('users.updated', { lang }),
            data: meSafe,
        };
    }
    async blockByEmail(body, adminId) {
        const info = {
            blockedAt: new Date().toISOString(),
            blockedBy: adminId,
            reason: body.reason,
            until: body.until ?? null,
        };
        await this.blocks.blockByEmail(body.email, info);
        return {
            message: 'Conta bloqueada por e-mail (flag no Redis).',
            data: { email: body.email, ...info },
        };
    }
    async unblockByEmail(email, adminId) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        await this.blocks.unblockByEmail(email, adminId);
        return {
            message: await this.i18n.translate('auth.email_block_removed', { lang }),
            data: { email },
        };
    }
    async listBlocks(q) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const { data, pagination } = await this.blocks.listBlocks(q);
        return {
            message: data.length
                ? await this.i18n.translate('auth.blocks_listed', { lang })
                : await this.i18n.translate('auth.blocks_empty', { lang }),
            data,
            pagination,
        };
    }
    async listBlockHistory(q) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const { data, pagination } = await this.blocks.listHistory(q);
        return {
            message: data.length
                ? await this.i18n.translate('auth.blocks_history_listed', { lang })
                : await this.i18n.translate('auth.blocks_history_empty', { lang }),
            data,
            pagination,
        };
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.UseInterceptors)(login_rate_limit_interceptor_1.LoginRateLimitInterceptor),
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_schema_1.LoginDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.UseGuards)(csrf_guard_1.CsrfGuard),
    (0, common_1.UseInterceptors)(rate_limit_interceptor_1.RateLimitInterceptor),
    (0, common_1.Post)('refresh'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('logout'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('me'),
    __param(0, (0, user_decorator_1.User)('userId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "me", null);
__decorate([
    (0, common_1.Post)('unlock'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "unlockApi", null);
__decorate([
    (0, common_1.Post)('verify'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "verifyApi", null);
__decorate([
    (0, common_1.Post)('approve-device'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "approveDeviceApi", null);
__decorate([
    (0, common_1.Post)('devices/resend-approve'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resendApprove", null);
__decorate([
    (0, common_1.Get)('test-email-config'),
    (0, rule_decorator_1.Authz)('administrator'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "testEmailConfig", null);
__decorate([
    (0, common_1.Get)('clear-email-dedupe'),
    (0, rule_decorator_1.Authz)('administrator'),
    __param(0, (0, common_1.Query)('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "clearEmailDedupe", null);
__decorate([
    (0, common_1.Post)('token/check'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "checkToken", null);
__decorate([
    (0, common_1.Post)('forgot-password'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_schema_1.ForgotPasswordDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "forgotPassword", null);
__decorate([
    (0, common_1.Post)('reset-password'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_schema_1.ResetPasswordDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Post)('reject-device'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "rejectDeviceApi", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('devices/whitelist'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, devices_schema_1.WhitelistListDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listWhitelist", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('devices/blacklist'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, devices_schema_1.BlacklistListDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listBlacklist", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('devices/whitelist/history'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, devices_schema_1.WhitelistListDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listWhitelistHistory", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('devices/blacklist/history'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, devices_schema_1.BlacklistListDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listBlacklistHistory", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)('devices/whitelist/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "removeWhitelist", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)('devices/blacklist/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "removeBlacklist", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('devices/whitelist/:id/restore'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "restoreWhitelist", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('devices/blacklist/:id/restore'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "restoreBlacklist", null);
__decorate([
    (0, common_1.Post)('report-login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "reportLoginApi", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('change-password'),
    __param(0, (0, user_decorator_1.User)('userId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, auth_schema_1.ChangePasswordDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "changePassword", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)('me'),
    __param(0, (0, user_decorator_1.User)('userId')),
    __param(1, (0, user_decorator_1.User)('email')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Req)()),
    __param(4, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, auth_schema_1.UpdateMeDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "updateMe", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Put)('block-by-email'),
    (0, rule_decorator_1.Authz)('users.block_access'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "blockByEmail", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Delete)('block-by-email'),
    (0, rule_decorator_1.Authz)('users.unblock_access'),
    __param(0, (0, common_1.Query)('email')),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "unblockByEmail", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('blocks'),
    (0, rule_decorator_1.Authz)('users.block_access'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [blocks_schema_1.BlocksListDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listBlocks", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('blocks/history'),
    (0, rule_decorator_1.Authz)('users.block_access'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [blocks_schema_1.BlocksHistoryListDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listBlockHistory", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __param(5, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __param(6, (0, typeorm_1.InjectRepository)(trusted_device_entity_1.TrustedDevice)),
    __param(7, (0, typeorm_1.InjectRepository)(blacklisted_device_entity_1.BlacklistedDevice)),
    __param(8, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        nestjs_i18n_1.I18nService,
        security_alerts_service_1.SecurityAlertsService,
        account_block_service_1.AccountBlockService,
        redis_service_1.RedisService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService,
        users_service_1.UsersService,
        roles_service_1.RolesService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map