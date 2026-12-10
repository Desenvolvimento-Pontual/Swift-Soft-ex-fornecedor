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
var SecurityAlertsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityAlertsService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const redis_service_1 = require("../_common/redis/redis.service");
const mail_service_1 = require("../_common/mail/mail.service");
const crypto = __importStar(require("node:crypto"));
const node_crypto_1 = require("node:crypto");
const ttl_parser_1 = require("./utils/ttl-parser");
const ip_util_1 = require("./utils/ip.util");
const bcrypt = __importStar(require("bcryptjs"));
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../administration/users/user.entity");
const refresh_token_entity_1 = require("./refresh-token.entity");
const trusted_device_entity_1 = require("./trusted-device.entity");
const blacklisted_device_entity_1 = require("./blacklisted-device.entity");
let SecurityAlertsService = SecurityAlertsService_1 = class SecurityAlertsService {
    constructor(jwt, redis, mail, dataSource, userRepo, refreshTokenRepo, trustedDeviceRepo, blacklistedDeviceRepo) {
        this.jwt = jwt;
        this.redis = redis;
        this.mail = mail;
        this.dataSource = dataSource;
        this.userRepo = userRepo;
        this.refreshTokenRepo = refreshTokenRepo;
        this.trustedDeviceRepo = trustedDeviceRepo;
        this.blacklistedDeviceRepo = blacklistedDeviceRepo;
        this.logger = new common_1.Logger(SecurityAlertsService_1.name);
    }
    async sendLoginUnlock(email, emailKeyHash, ipKeyHash, subnet, ua) {
        const jti = crypto.randomUUID();
        const token = await this.jwt.signAsync({
            typ: 'login_unlock',
            email,
            emailKeyHash,
            ipKeyHash,
            jti,
        }, {
            secret: process.env.EMAIL_TOKEN_SECRET,
            expiresIn: process.env.EMAIL_TOKEN_TTL || '15m',
        });
        const jtiReport = crypto.randomUUID();
        const reportToken = await this.jwt.signAsync({
            typ: 'login_report',
            email,
            emailKeyHash,
            ipKeyHash,
            subnet,
            ua,
            jti: jtiReport,
        }, {
            secret: process.env.EMAIL_TOKEN_SECRET,
            expiresIn: process.env.EMAIL_TOKEN_TTL || '15m',
        });
        const base = process.env.APP_WEB_URL?.replace(/\/+$/, '') || '';
        const unlockUrl = `${base}/unlock#t=${encodeURIComponent(token)}`;
        const blockUrl = `${base}/report-login#t=${encodeURIComponent(reportToken)}`;
        this.logger.log(`[LOGIN_UNLOCK] Tentando enviar email para: ${email}`);
        this.logger.log(`[LOGIN_UNLOCK] URLs geradas - Unlock: ${unlockUrl}`);
        this.logger.log(`[LOGIN_UNLOCK] URLs geradas - Block: ${blockUrl}`);
        try {
            await this.mail.sendLoginUnlockEmail(email, unlockUrl, blockUrl);
            this.logger.log(`[LOGIN_UNLOCK] Email enviado com sucesso para: ${email}`);
        }
        catch (error) {
            this.logger.error(`[LOGIN_UNLOCK] Erro ao enviar email para ${email}:`, error);
            throw error;
        }
    }
    async unlockLogin(token) {
        let payload;
        try {
            payload = await this.jwt.verifyAsync(token, {
                secret: process.env.EMAIL_TOKEN_SECRET,
            });
            if (payload.typ !== 'login_unlock')
                throw new Error('invalid type');
        }
        catch {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        const usedKey = `unlock:jti:${payload.jti}`;
        if (await this.redis.get(usedKey)) {
            throw new common_1.UnauthorizedException('Token já utilizado');
        }
        await this.redis.set(usedKey, '1', 60 * 60);
        const emailCnt = `rl:login:cnt:${payload.emailKeyHash}`;
        const emailLock = `rl:login:lock:${payload.emailKeyHash}`;
        const ipCnt = payload.ipKeyHash
            ? `rl:login:cnt:${payload.ipKeyHash}`
            : undefined;
        const ipLock = payload.ipKeyHash
            ? `rl:login:lock:${payload.ipKeyHash}`
            : undefined;
        const legacyHash = (0, node_crypto_1.createHash)('sha256')
            .update(`login:email:${payload.email.toLowerCase()}`)
            .digest('hex');
        const legacyCnt = `rl:login:cnt:${legacyHash}`;
        const legacyLock = `rl:login:lock:${legacyHash}`;
        const results = await Promise.all([
            this.redis.del(emailCnt),
            this.redis.del(emailLock),
            ...(ipCnt ? [this.redis.del(ipCnt)] : []),
            ...(ipLock ? [this.redis.del(ipLock)] : []),
            this.redis.del(legacyCnt),
            this.redis.del(legacyLock),
            this.redis.del(`rl:login:mailsent:${payload.emailKeyHash}`),
        ]);
        const removed = results.reduce((a, b) => a + (b || 0), 0);
        this.logger.log(`unlockLogin: removed ${removed} keys for ${payload.email}`);
        return removed > 0;
    }
    async reportSuspiciousLogin(token) {
        let payload;
        try {
            payload = await this.jwt.verifyAsync(token, {
                secret: process.env.EMAIL_TOKEN_SECRET,
            });
            if (payload.typ !== 'login_report')
                throw new Error('invalid type');
        }
        catch {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        const usedKey = `loginreport:jti:${payload.jti}`;
        if (await this.redis.get(usedKey)) {
            throw new common_1.UnauthorizedException('Token já utilizado');
        }
        await this.redis.set(usedKey, '1', 60 * 60);
        const normalizedEmail = payload.email.toLowerCase().trim();
        const user = await this.userRepo.findOne({
            where: { email: normalizedEmail, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true },
        });
        if (!user)
            return true;
        if (payload.subnet && payload.ua) {
            const devHash = (0, ip_util_1.deviceHash)(payload.subnet, payload.ua);
            await this.trustedDeviceRepo.update({ userId: user.id, deviceHash: devHash, deletedAt: (0, typeorm_2.IsNull)() }, { deletedAt: new Date() });
            await this.blacklistedDeviceRepo.upsert({
                userId: user.id,
                deviceHash: devHash,
                userAgent: payload.ua,
                ipSubnet: payload.subnet,
                deletedAt: null,
            }, { conflictPaths: ['userId', 'deviceHash'] });
        }
        await this.dataSource.transaction(async (manager) => {
            await manager
                .getRepository(refresh_token_entity_1.RefreshToken)
                .update({ userId: user.id, revoked: false }, { revoked: true });
            await manager
                .getRepository(user_entity_1.User)
                .increment({ id: user.id }, 'tokenVersion', 1);
        });
        return true;
    }
    async sendEmailVerification(userId, email, subnet, ua) {
        const jti = crypto.randomUUID();
        const devHash = subnet && ua ? (0, ip_util_1.deviceHash)(subnet, ua) : undefined;
        const token = await this.jwt.signAsync({
            typ: 'email_verify',
            uid: userId,
            email,
            jti,
            devHash,
            subnet,
            ua,
        }, {
            secret: process.env.EMAIL_TOKEN_SECRET,
            expiresIn: process.env.EMAIL_TOKEN_TTL || '15m',
        });
        const ttlSec = Math.ceil((0, ttl_parser_1.parseTTL)(process.env.EMAIL_TOKEN_TTL || '15m') / 1000);
        const dedupeKey = `emailverify:mailsent:${userId}:${devHash ?? 'none'}`;
        const existingDedupe = await this.redis.get(dedupeKey);
        if (!existingDedupe) {
            const base = process.env.APP_WEB_URL?.replace(/\/+$/, '') || '';
            const verifyUrl = `${base}/verify#t=${encodeURIComponent(token)}`;
            this.logger.log(`[EMAIL_VERIFICATION] Tentando enviar email para: ${email} (userId: ${userId})`);
            this.logger.log(`[EMAIL_VERIFICATION] URL gerada: ${verifyUrl}`);
            try {
                await this.mail.sendEmailVerificationEmail(email, verifyUrl);
                await this.redis.set(dedupeKey, '1', ttlSec);
                this.logger.log(`[EMAIL_VERIFICATION] Email enviado com sucesso para: ${email}`);
            }
            catch (error) {
                this.logger.error(`[EMAIL_VERIFICATION] Erro ao enviar email para ${email}:`, error);
                throw error;
            }
        }
        else {
            this.logger.log(`[EMAIL_VERIFICATION] Email já enviado recentemente para userId: ${userId}, pulando envio`);
        }
    }
    async verifyEmail(token) {
        let payload;
        try {
            payload = await this.jwt.verifyAsync(token, {
                secret: process.env.EMAIL_TOKEN_SECRET,
            });
            if (payload.typ !== 'email_verify')
                throw new Error('invalid type');
        }
        catch {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        const usedKey = `verify:jti:${payload.jti}`;
        if (await this.redis.get(usedKey)) {
            throw new common_1.UnauthorizedException('Token já utilizado');
        }
        await this.redis.set(usedKey, '1', 60 * 60);
        const user = await this.userRepo.findOne({
            where: { id: payload.uid, deletedAt: (0, typeorm_2.IsNull)() },
            select: { email: true },
        });
        if (!user || user.email.toLowerCase() !== payload.email.toLowerCase()) {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        const updateRes = await this.userRepo.update({
            id: payload.uid,
            deletedAt: (0, typeorm_2.IsNull)(),
            email: payload.email.toLowerCase(),
        }, { emailVerifiedAt: new Date() });
        if (!updateRes.affected) {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        if (payload.devHash) {
            await this.trustedDeviceRepo.upsert({
                userId: payload.uid,
                deviceHash: payload.devHash,
                lastSeen: new Date(),
                userAgent: payload.ua ?? '',
                ipSubnet: payload.subnet ?? '',
                deletedAt: null,
            }, { conflictPaths: ['userId', 'deviceHash'] });
            await this.redis.del(`deviceapprove:mailsent:${payload.uid}:${payload.devHash}`);
        }
        await this.redis.del(`emailverify:mailsent:${payload.uid}:none`);
        this.logger.log(`Email verified for user ${payload.uid} (${payload.email})`);
        return true;
    }
    async isTrustedDevice(userId, subnet, ua) {
        const devHash = (0, ip_util_1.deviceHash)(subnet, ua);
        const found = await this.trustedDeviceRepo.findOne({
            where: { userId, deviceHash: devHash, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true },
        });
        return { trusted: !!found, devHash };
    }
    async sendNewDeviceApproval(userId, email, subnet, ua) {
        const devHash = (0, ip_util_1.deviceHash)(subnet, ua);
        const ttlSec = Math.ceil((0, ttl_parser_1.parseTTL)(process.env.EMAIL_TOKEN_TTL || '15m') / 1000);
        const dedupeKey = `deviceapprove:mailsent:${userId}:${devHash}`;
        if (await this.redis.get(dedupeKey))
            return;
        const jtiApprove = crypto.randomUUID();
        const approveToken = await this.jwt.signAsync({
            typ: 'device_approve',
            uid: userId,
            email,
            subnet,
            ua,
            devHash,
            jti: jtiApprove,
        }, {
            secret: process.env.EMAIL_TOKEN_SECRET,
            expiresIn: process.env.EMAIL_TOKEN_TTL || '15m',
        });
        const jtiReject = crypto.randomUUID();
        const rejectToken = await this.jwt.signAsync({
            typ: 'device_reject',
            uid: userId,
            email,
            subnet,
            ua,
            devHash,
            jti: jtiReject,
        }, {
            secret: process.env.EMAIL_TOKEN_SECRET,
            expiresIn: process.env.EMAIL_TOKEN_TTL || '15m',
        });
        const base = process.env.APP_WEB_URL?.replace(/\/+$/, '') || '';
        const approveUrl = `${base}/approve-device#t=${encodeURIComponent(approveToken)}`;
        const blockUrl = `${base}/reject-device#t=${encodeURIComponent(rejectToken)}`;
        this.logger.log(`[NEW_DEVICE] Tentando enviar email para: ${email} (userId: ${userId})`);
        this.logger.log(`[NEW_DEVICE] Device info - Subnet: ${subnet}, UA: ${ua}`);
        this.logger.log(`[NEW_DEVICE] URLs geradas - Approve: ${approveUrl}`);
        this.logger.log(`[NEW_DEVICE] URLs geradas - Reject: ${blockUrl}`);
        try {
            await this.mail.sendNewDeviceApprovalEmail(email, approveUrl, blockUrl, subnet, ua);
            await this.redis.set(dedupeKey, '1', ttlSec);
            this.logger.log(`[NEW_DEVICE] Email enviado com sucesso para: ${email}`);
        }
        catch (error) {
            this.logger.error(`[NEW_DEVICE] Erro ao enviar email para ${email}:`, error);
            throw error;
        }
        return { approveUrl, blockUrl, devHash };
    }
    async approveDevice(token) {
        let payload;
        try {
            payload = await this.jwt.verifyAsync(token, {
                secret: process.env.EMAIL_TOKEN_SECRET,
            });
            if (payload.typ !== 'device_approve')
                throw new Error('invalid type');
        }
        catch {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        const usedKey = `deviceapprove:jti:${payload.jti}`;
        if (await this.redis.get(usedKey)) {
            throw new common_1.UnauthorizedException('Token já utilizado');
        }
        await this.redis.set(usedKey, '1', 60 * 60);
        await this.trustedDeviceRepo.upsert({
            userId: payload.uid,
            deviceHash: payload.devHash,
            lastSeen: new Date(),
            userAgent: payload.ua,
            ipSubnet: payload.subnet,
            deletedAt: null,
        }, { conflictPaths: ['userId', 'deviceHash'] });
        await this.redis.del(`deviceapprove:mailsent:${payload.uid}:${payload.devHash}`);
        this.logger.log(`Device approved for user ${payload.uid} (${payload.subnet})`);
        return true;
    }
    async rejectDevice(token) {
        let payload;
        try {
            payload = await this.jwt.verifyAsync(token, {
                secret: process.env.EMAIL_TOKEN_SECRET,
            });
            if (payload.typ !== 'device_reject')
                throw new Error('invalid type');
        }
        catch {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        const usedKey = `devreject:jti:${payload.jti}`;
        if (await this.redis.get(usedKey)) {
            throw new common_1.UnauthorizedException('Token já utilizado');
        }
        await this.redis.set(usedKey, '1', 60 * 60);
        await this.trustedDeviceRepo.update({
            userId: payload.uid,
            deviceHash: payload.devHash,
            deletedAt: (0, typeorm_2.IsNull)(),
        }, { deletedAt: new Date() });
        await this.blacklistedDeviceRepo.upsert({
            userId: payload.uid,
            deviceHash: payload.devHash,
            userAgent: payload.ua,
            ipSubnet: payload.subnet,
            deletedAt: null,
        }, { conflictPaths: ['userId', 'deviceHash'] });
        await this.dataSource.transaction(async (manager) => {
            await manager
                .getRepository(refresh_token_entity_1.RefreshToken)
                .update({ userId: payload.uid, revoked: false }, { revoked: true });
            await manager
                .getRepository(user_entity_1.User)
                .increment({ id: payload.uid }, 'tokenVersion', 1);
        });
        this.logger.warn(`Device REJECTED and blacklisted for user ${payload.uid} (${payload.subnet})`);
        await this.redis.del(`deviceapprove:mailsent:${payload.uid}:${payload.devHash}`);
        return true;
    }
    async sendPasswordReset(email) {
        const normalizedEmail = email.toLowerCase().trim();
        const user = await this.userRepo.findOne({
            where: { email: normalizedEmail, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true, email: true },
        });
        if (!user) {
            return;
        }
        console.log(`[PASSWORD_RESET] Usuário encontrado: ID=${user.id}, Email=${user.email}`);
        const jti = crypto.randomUUID();
        const token = await this.jwt.signAsync({
            typ: 'pwd_reset',
            uid: user.id,
            email: user.email,
            jti,
        }, {
            secret: process.env.PASSWORD_RESET_SECRET || process.env.EMAIL_TOKEN_SECRET,
            expiresIn: process.env.PASSWORD_RESET_TTL ||
                process.env.EMAIL_TOKEN_TTL ||
                '15m',
        });
        const ttlMs = (0, ttl_parser_1.parseTTL)(process.env.PASSWORD_RESET_TTL || process.env.EMAIL_TOKEN_TTL || '15m');
        const ttlSec = Math.ceil(ttlMs / 1000);
        const dedupeKey = `pwdreset:mailsent:${user.id}`;
        const existingDedupe = await this.redis.get(dedupeKey);
        if (existingDedupe) {
            console.log(`[PASSWORD_RESET] Email já enviado recentemente para usuário ${user.id}`);
            return;
        }
        const base = process.env.APP_WEB_URL?.replace(/\/+$/, '') || '';
        const resetUrl = `${base}/reset#t=${encodeURIComponent(token)}`;
        this.logger.log(`[PASSWORD_RESET] Tentando enviar email para: ${user.email} (userId: ${user.id})`);
        this.logger.log(`[PASSWORD_RESET] URL gerada: ${resetUrl}`);
        try {
            await this.mail.sendPasswordResetEmail(user.email, resetUrl);
            await this.redis.set(dedupeKey, '1', ttlSec);
            this.logger.log(`[PASSWORD_RESET] Email enviado com sucesso para: ${user.email}`);
        }
        catch (error) {
            this.logger.error(`[PASSWORD_RESET] Erro ao enviar email para ${user.email}:`, error);
            throw error;
        }
    }
    async resetPassword(token, newPassword) {
        let payload;
        try {
            payload = await this.jwt.verifyAsync(token, {
                secret: process.env.PASSWORD_RESET_SECRET || process.env.EMAIL_TOKEN_SECRET,
            });
            if (payload.typ !== 'pwd_reset')
                throw new Error('invalid type');
        }
        catch {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        const usedKey = `pwdreset:jti:${payload.jti}`;
        if (await this.redis.get(usedKey)) {
            throw new common_1.UnauthorizedException('Token já utilizado');
        }
        await this.redis.set(usedKey, '1', 60 * 60);
        const user = await this.userRepo.findOne({
            where: { id: payload.uid, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Token inválido ou expirado');
        }
        const hash = await bcrypt.hash(newPassword, 12);
        await this.dataSource.transaction(async (manager) => {
            await manager
                .getRepository(user_entity_1.User)
                .update({ id: user.id }, { password: hash });
            await manager
                .getRepository(user_entity_1.User)
                .increment({ id: user.id }, 'tokenVersion', 1);
            await manager
                .getRepository(refresh_token_entity_1.RefreshToken)
                .update({ userId: user.id, revoked: false }, { revoked: true });
        });
        await this.redis.del(`pwdreset:mailsent:${user.id}`);
        return true;
    }
};
exports.SecurityAlertsService = SecurityAlertsService;
exports.SecurityAlertsService = SecurityAlertsService = SecurityAlertsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(4, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(5, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __param(6, (0, typeorm_1.InjectRepository)(trusted_device_entity_1.TrustedDevice)),
    __param(7, (0, typeorm_1.InjectRepository)(blacklisted_device_entity_1.BlacklistedDevice)),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        redis_service_1.RedisService,
        mail_service_1.MailService,
        typeorm_2.DataSource,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], SecurityAlertsService);
//# sourceMappingURL=security-alerts.service.js.map