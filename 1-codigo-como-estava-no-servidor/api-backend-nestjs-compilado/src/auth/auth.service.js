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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const users_service_1 = require("../administration/users/users.service");
const bcrypt = __importStar(require("bcryptjs"));
const nestjs_i18n_1 = require("nestjs-i18n");
const security_alerts_service_1 = require("./security-alerts.service");
const account_block_service_1 = require("./account-block.service");
const ttl_parser_1 = require("./utils/ttl-parser");
const crypto = __importStar(require("node:crypto"));
const node_crypto_1 = require("node:crypto");
const ip_util_1 = require("./utils/ip.util");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const refresh_token_entity_1 = require("./refresh-token.entity");
const user_entity_1 = require("../administration/users/user.entity");
const blacklisted_device_entity_1 = require("./blacklisted-device.entity");
const trusted_device_entity_1 = require("./trusted-device.entity");
let AuthService = AuthService_1 = class AuthService {
    constructor(jwt, usersService, i18n, alerts, blocks, dataSource, rtRepo, usersRepo, blRepo, wlRepo) {
        this.jwt = jwt;
        this.usersService = usersService;
        this.i18n = i18n;
        this.alerts = alerts;
        this.blocks = blocks;
        this.dataSource = dataSource;
        this.rtRepo = rtRepo;
        this.usersRepo = usersRepo;
        this.blRepo = blRepo;
        this.wlRepo = wlRepo;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    getLang() {
        return nestjs_i18n_1.I18nContext.current()?.lang;
    }
    isLoginSecurityStrict() {
        if (process.env.SKIP_EMAIL_DEVICE_VERIFICATION === 'true') {
            return false;
        }
        return process.env.NODE_ENV === 'production';
    }
    async signAccessToken(user) {
        return this.jwt.signAsync({ sub: user.id, email: user.email, vs: user.tokenVersion }, {
            secret: process.env.ACCESS_TOKEN_SECRET,
            expiresIn: process.env.ACCESS_TOKEN_TTL || '15m',
        });
    }
    async validateUser(email, password) {
        const user = await this.usersService.findUserForAuth(email);
        if (!user)
            return null;
        const ok = await bcrypt.compare(password, user.password);
        return ok ? user : null;
    }
    async login(email, password, reqId, ip, ua) {
        const lang = this.getLang();
        const normalizedEmail = email.toLowerCase().trim();
        const adminBlockByEmail = await this.blocks.getBlockByEmail(normalizedEmail);
        if (adminBlockByEmail) {
            const when = new Date(adminBlockByEmail.blockedAt).toLocaleString('pt-BR');
            const msg = (await this.i18n.translate('auth.account_blocked', { lang })) ||
                `Conta bloqueada em ${when}.`;
            throw new common_1.ForbiddenException(msg);
        }
        const subnet = (0, ip_util_1.ipToSubnet)(ip);
        const uaSafe = ua ?? '';
        const devHash = (0, ip_util_1.deviceHash)(subnet, uaSafe);
        const existingUser = await this.usersService.findUserForAuth(normalizedEmail);
        if (existingUser) {
            const adminBlockByUser = await this.blocks.getBlockByUser(existingUser.id);
            if (adminBlockByUser) {
                const when = new Date(adminBlockByUser.blockedAt).toLocaleString('pt-BR');
                const msg = (await this.i18n.translate('auth.account_blocked', { lang })) ||
                    `Conta bloqueada em ${when}.`;
                throw new common_1.ForbiddenException(msg);
            }
            const blocked = await this.blRepo.findOne({
                where: {
                    userId: existingUser.id,
                    deviceHash: devHash,
                    deletedAt: null,
                },
                select: { id: true },
            });
            if (blocked) {
                throw new common_1.ForbiddenException(await this.i18n.translate('auth.device_blocked', { lang }));
            }
        }
        const user = await this.validateUser(normalizedEmail, password);
        if (!user) {
            const emailHash = (0, node_crypto_1.createHash)('sha256')
                .update(email.toLowerCase().trim())
                .digest('hex')
                .substring(0, 8);
            this.logger.warn(JSON.stringify({
                event: 'login_failed',
                emailHash,
                reqId,
                ip,
                timestamp: new Date().toISOString(),
            }));
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.invalid_credentials', { lang }));
        }
        const strict = this.isLoginSecurityStrict();
        if (!strict && !user.emailVerifiedAt) {
            await this.usersRepo.update({ id: user.id }, {
                emailVerifiedAt: new Date(),
            });
            this.logger.log(process.env.SKIP_EMAIL_DEVICE_VERIFICATION === 'true'
                ? `[SKIP_VERIFICATIONS] E-mail marcado como verificado para userId: ${user.id}`
                : `[DEV] E-mail marcado como verificado automaticamente (ambiente não-produção) userId: ${user.id}`);
        }
        if (strict && !user.emailVerifiedAt) {
            try {
                await this.alerts.sendEmailVerification(user.id, user.email, subnet, uaSafe);
            }
            catch (e) {
                this.logger.warn(`sendEmailVerification falhou: ${e?.message || e}`);
            }
            throw new common_1.ForbiddenException(await this.i18n.translate('auth.email_not_verified', { lang }));
        }
        let trust = await this.alerts.isTrustedDevice(user.id, subnet, uaSafe);
        if (!strict && !trust.trusted) {
            await this.wlRepo.upsert({
                userId: user.id,
                deviceHash: devHash,
                lastSeen: new Date(),
                userAgent: uaSafe,
                ipSubnet: subnet,
                deletedAt: null,
            }, { conflictPaths: ['userId', 'deviceHash'] });
            trust = { trusted: true, devHash };
            this.logger.log(process.env.SKIP_EMAIL_DEVICE_VERIFICATION === 'true'
                ? `[SKIP_VERIFICATIONS] Dispositivo marcado como confiável para userId: ${user.id}`
                : `[DEV] Dispositivo marcado como confiável automaticamente (ambiente não-produção) userId: ${user.id}`);
        }
        if (strict && !trust.trusted) {
            try {
                await this.alerts.sendNewDeviceApproval(user.id, user.email, subnet, uaSafe);
            }
            catch (e) {
                this.logger.warn(`sendNewDeviceApproval falhou: ${e?.message || e}`);
            }
            throw new common_1.ForbiddenException(await this.i18n.translate('auth.new_device_verification_required', {
                lang,
            }));
        }
        let newPlainRT = '';
        let updatedUser;
        await this.dataSource.transaction(async (manager) => {
            await manager
                .getRepository(refresh_token_entity_1.RefreshToken)
                .update({ userId: user.id, revoked: false }, { revoked: true });
            const inc = await manager
                .getRepository(user_entity_1.User)
                .createQueryBuilder()
                .update(user_entity_1.User)
                .set({ tokenVersion: () => `"token_version" + 1` })
                .where({ id: user.id })
                .returning(['id', 'email', 'token_version'])
                .execute();
            const row = inc.raw?.[0];
            updatedUser = {
                id: row?.id ?? user.id,
                email: row?.email ?? user.email,
                tokenVersion: row?.token_version ?? user.tokenVersion + 1,
            };
            const id = crypto.randomUUID();
            const secret = crypto.randomUUID();
            const tokenHash = await bcrypt.hash(secret, 12);
            const ttl = process.env.REFRESH_TOKEN_TTL || '7d';
            const expiresAt = (0, ttl_parser_1.addTTLToDate)(ttl);
            await manager.getRepository(refresh_token_entity_1.RefreshToken).insert({
                id,
                userId: user.id,
                tokenHash,
                deviceHash: trust.devHash,
                expiresAt,
                revoked: false,
            });
            newPlainRT = `${id}.${secret}`;
        });
        const accessToken = await this.signAccessToken(updatedUser);
        const refreshToken = newPlainRT;
        this.logger.log(JSON.stringify({
            event: 'login_success',
            userId: user.id,
            email,
            reqId,
            ip,
            timestamp: new Date().toISOString(),
        }));
        await this.wlRepo
            .createQueryBuilder()
            .update(trusted_device_entity_1.TrustedDevice)
            .set({ lastSeen: () => 'NOW()' })
            .where({ userId: user.id, deviceHash: trust.devHash })
            .execute();
        const message = await this.i18n.translate('auth.login_success', { lang });
        const publicUser = { ...user };
        delete publicUser.password;
        return { message, data: { user: publicUser, accessToken, refreshToken } };
    }
    async refresh(providedRt, reqId, ip, ua) {
        const lang = this.getLang();
        if (!providedRt) {
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.missing_refresh', { lang }));
        }
        const [id, secret] = providedRt.split('.');
        if (!id || !secret) {
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.refresh_invalid', { lang }));
        }
        const token = await this.rtRepo.findOne({ where: { id } });
        if (!token || token.expiresAt < new Date()) {
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.refresh_invalid', { lang }));
        }
        if (token.revoked) {
            await this.rtRepo.update({ userId: token.userId, revoked: false }, { revoked: true });
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.refresh_invalid', { lang }));
        }
        const ok = await bcrypt.compare(secret, token.tokenHash);
        if (!ok) {
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.refresh_invalid', { lang }));
        }
        const user = await this.usersRepo.findOne({
            where: { id: token.userId, deletedAt: null },
        });
        if (!user) {
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.refresh_invalid', { lang }));
        }
        const adminBlock = await this.blocks.getBlockByUser(user.id);
        if (adminBlock) {
            await this.rtRepo.update({ userId: user.id, revoked: false }, { revoked: true });
            throw new common_1.ForbiddenException((await this.i18n.translate('auth.account_blocked', { lang })) ||
                'Conta bloqueada.');
        }
        const subnet = (0, ip_util_1.ipToSubnet)(ip);
        const uaSafe = ua ?? '';
        let trust = await this.alerts.isTrustedDevice(user.id, subnet, uaSafe);
        const blocked = await this.blRepo.findOne({
            where: {
                userId: user.id,
                deviceHash: trust.devHash,
                deletedAt: null,
            },
            select: { id: true },
        });
        if (blocked) {
            await this.rtRepo.update({ userId: user.id, revoked: false }, { revoked: true });
            throw new common_1.ForbiddenException(await this.i18n.translate('auth.device_blocked', { lang }));
        }
        if (token.deviceHash !== trust.devHash) {
            this.logger.warn(JSON.stringify({
                event: 'refresh_device_mismatch',
                userId: user.id,
                tokenDeviceHash: token.deviceHash,
                currentDeviceHash: trust.devHash,
                reqId,
                ip,
                timestamp: new Date().toISOString(),
            }));
            await this.rtRepo.update({ userId: user.id, revoked: false }, { revoked: true });
            throw new common_1.UnauthorizedException(await this.i18n.translate('auth.refresh_invalid', { lang }));
        }
        const strict = this.isLoginSecurityStrict();
        if (!strict && !trust.trusted) {
            const devHashRefresh = (0, ip_util_1.deviceHash)(subnet, uaSafe);
            await this.wlRepo.upsert({
                userId: user.id,
                deviceHash: devHashRefresh,
                lastSeen: new Date(),
                userAgent: uaSafe,
                ipSubnet: subnet,
                deletedAt: null,
            }, { conflictPaths: ['userId', 'deviceHash'] });
            trust = { trusted: true, devHash: devHashRefresh };
            this.logger.log(process.env.SKIP_EMAIL_DEVICE_VERIFICATION === 'true'
                ? `[SKIP_VERIFICATIONS] Dispositivo confiável no refresh userId: ${user.id}`
                : `[DEV] Dispositivo confiável no refresh (não-produção) userId: ${user.id}`);
        }
        if (strict && !trust.trusted) {
            try {
                await this.alerts.sendNewDeviceApproval(user.id, user.email, subnet, uaSafe);
            }
            catch (e) {
                this.logger.warn(`sendNewDeviceApproval (refresh) falhou: ${e?.message || e}`);
            }
            throw new common_1.ForbiddenException(await this.i18n.translate('auth.new_device_verification_required', {
                lang,
            }));
        }
        const newPlain = await this.dataSource.transaction(async (manager) => {
            const newId = crypto.randomUUID();
            const newSecret = crypto.randomUUID();
            const newTokenHash = await bcrypt.hash(newSecret, 12);
            const ttl = process.env.REFRESH_TOKEN_TTL || '7d';
            const expiresAt = (0, ttl_parser_1.addTTLToDate)(ttl);
            const revoke = await manager
                .getRepository(refresh_token_entity_1.RefreshToken)
                .createQueryBuilder()
                .update(refresh_token_entity_1.RefreshToken)
                .set({ revoked: true, replacedById: newId })
                .where('id = :id AND revoked = :rv', { id, rv: false })
                .execute();
            if ((revoke.affected ?? 0) !== 1) {
                throw new common_1.UnauthorizedException(await this.i18n.translate('auth.refresh_invalid', { lang }));
            }
            await manager.getRepository(refresh_token_entity_1.RefreshToken).insert({
                id: newId,
                userId: token.userId,
                tokenHash: newTokenHash,
                deviceHash: token.deviceHash,
                expiresAt,
                revoked: false,
            });
            return `${newId}.${newSecret}`;
        });
        this.logger.log(JSON.stringify({
            event: 'token_refreshed',
            userId: user.id,
            oldTokenId: id,
            reqId,
            ip,
            timestamp: new Date().toISOString(),
        }));
        await this.wlRepo
            .createQueryBuilder()
            .update(trusted_device_entity_1.TrustedDevice)
            .set({ lastSeen: () => 'NOW()' })
            .where({ userId: user.id, deviceHash: trust.devHash })
            .execute();
        const accessToken = await this.signAccessToken({
            id: user.id,
            email: user.email,
            tokenVersion: user.tokenVersion,
        });
        const message = await this.i18n.translate('auth.token_refreshed', { lang });
        return { message, data: { accessToken, refreshToken: newPlain } };
    }
    async logout(userId, providedRt, reqId, ip) {
        const lang = this.getLang();
        if (providedRt) {
            const [id] = providedRt.split('.');
            if (id) {
                await this.rtRepo.update({ id, userId, revoked: false }, { revoked: true });
            }
        }
        else {
            await this.rtRepo.update({ userId, revoked: false }, { revoked: true });
        }
        await this.usersRepo
            .createQueryBuilder()
            .update(user_entity_1.User)
            .set({ tokenVersion: () => `"token_version" + 1` })
            .where({ id: userId })
            .execute();
        this.logger.log(JSON.stringify({
            event: 'logout',
            userId,
            tokenId: providedRt ? providedRt.split('.')[0] : 'all',
            reqId,
            ip,
            timestamp: new Date().toISOString(),
        }));
        const message = await this.i18n.translate('auth.logged_out', { lang });
        return { message };
    }
    async cleanupExpiredTokens() {
        const res = await this.rtRepo
            .createQueryBuilder()
            .delete()
            .from(refresh_token_entity_1.RefreshToken)
            .where('expires_at < NOW()')
            .execute();
        return res.affected ?? 0;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(6, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __param(7, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(8, (0, typeorm_1.InjectRepository)(blacklisted_device_entity_1.BlacklistedDevice)),
    __param(9, (0, typeorm_1.InjectRepository)(trusted_device_entity_1.TrustedDevice)),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        users_service_1.UsersService,
        nestjs_i18n_1.I18nService,
        security_alerts_service_1.SecurityAlertsService,
        account_block_service_1.AccountBlockService,
        typeorm_2.DataSource,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AuthService);
//# sourceMappingURL=auth.service.js.map