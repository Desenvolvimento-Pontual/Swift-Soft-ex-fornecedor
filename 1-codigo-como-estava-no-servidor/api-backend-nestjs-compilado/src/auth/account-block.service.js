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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountBlockService = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("../_common/redis/redis.service");
const node_crypto_1 = require("node:crypto");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_block_entity_1 = require("./account-block.entity");
const account_block_log_entity_1 = require("./account-block-log.entity");
function emailHash(email) {
    return (0, node_crypto_1.createHash)('sha256').update(email.toLowerCase().trim()).digest('hex');
}
let AccountBlockService = class AccountBlockService {
    constructor(redis, abRepo, logRepo) {
        this.redis = redis;
        this.abRepo = abRepo;
        this.logRepo = logRepo;
    }
    keyByUser(userId) {
        return `auth:adminblock:user:${userId}`;
    }
    keyByEmailHash(hash) {
        return `auth:adminblock:email:${hash}`;
    }
    secondsUntil(until) {
        if (!until)
            return undefined;
        const ms = new Date(until).getTime() - Date.now();
        if (ms <= 0)
            return 1;
        return Math.ceil(ms / 1000);
    }
    async getBlockByEmail(email) {
        const raw = await this.redis.get(this.keyByEmailHash(emailHash(email)));
        return raw ? JSON.parse(raw) : null;
    }
    async getBlockByUser(userId) {
        const raw = await this.redis.get(this.keyByUser(userId));
        return raw ? JSON.parse(raw) : null;
    }
    async isBlockedEmail(email) {
        return !!(await this.getBlockByEmail(email));
    }
    async isBlockedUser(userId) {
        return !!(await this.getBlockByUser(userId));
    }
    async logEvent(ev) {
        await this.logRepo.save(this.logRepo.create({
            action: ev.action,
            userId: ev.userId ?? null,
            email: ev.email ?? null,
            emailHash: ev.emailHash ?? null,
            actorId: ev.actorId ?? null,
            reason: ev.reason ?? null,
            until: ev.until ?? null,
        }));
    }
    async createDbBlock(params) {
        const emailPlain = params.email?.toLowerCase().trim() || null;
        const eh = emailPlain ? emailHash(emailPlain) : null;
        const row = await this.abRepo.save(this.abRepo.create({
            id: (0, node_crypto_1.randomUUID)(),
            userId: params.userId ?? null,
            email: emailPlain,
            emailHash: eh,
            reason: params.reason ?? null,
            blockedById: params.blockedBy ?? null,
            blockedAt: new Date(),
            until: params.until ?? null,
            status: 'active',
        }));
        await this.logEvent({
            action: 'block',
            userId: row.userId ?? null,
            email: row.email ?? null,
            emailHash: row.emailHash ?? null,
            actorId: params.blockedBy ?? null,
            reason: row.reason ?? null,
            until: row.until ?? null,
        });
        return row;
    }
    async closeActiveBlocks(where) {
        const emailPlain = where.email?.toLowerCase().trim();
        const eh = emailPlain ? emailHash(emailPlain) : null;
        const qb = this.abRepo
            .createQueryBuilder()
            .update(account_block_entity_1.AccountBlock)
            .set({
            status: where.statusTo,
            unblockedAt: new Date(),
            unblockedById: where.actorId ?? null,
        })
            .where('status = :st', { st: 'active' });
        if (where.userId)
            qb.andWhere('user_id = :uid', { uid: where.userId });
        if (eh)
            qb.andWhere('email_hash = :eh', { eh });
        const res = await qb.execute();
        if ((res.affected ?? 0) > 0) {
            await this.logEvent({
                action: where.statusTo === 'expired' ? 'expire' : 'unblock',
                userId: where.userId ?? null,
                email: emailPlain ?? null,
                emailHash: eh ?? null,
                actorId: where.actorId ?? null,
            });
        }
        return res.affected ?? 0;
    }
    async blockByUser(userId, info, userEmail) {
        const ttl = this.secondsUntil(info.until ?? null);
        const payload = JSON.stringify(info);
        await this.redis.set(this.keyByUser(userId), payload, ttl);
        if (userEmail) {
            await this.redis.set(this.keyByEmailHash(emailHash(userEmail)), payload, ttl);
        }
        await this.createDbBlock({
            userId,
            email: userEmail ?? null,
            blockedBy: info.blockedBy ?? null,
            reason: info.reason ?? null,
            until: info.until ? new Date(info.until) : null,
        });
    }
    async blockByEmail(email, info) {
        const ttl = this.secondsUntil(info.until ?? null);
        const payload = JSON.stringify(info);
        await this.redis.set(this.keyByEmailHash(emailHash(email)), payload, ttl);
        await this.createDbBlock({
            userId: null,
            email,
            blockedBy: info.blockedBy ?? null,
            reason: info.reason ?? null,
            until: info.until ? new Date(info.until) : null,
        });
    }
    async unblockByUser(userId, userEmail) {
        await this.redis.del(this.keyByUser(userId));
        if (userEmail)
            await this.redis.del(this.keyByEmailHash(emailHash(userEmail)));
        await this.closeActiveBlocks({ userId, statusTo: 'unblocked' });
    }
    async unblockByEmail(email, actorId) {
        await this.redis.del(this.keyByEmailHash(emailHash(email)));
        await this.closeActiveBlocks({
            email,
            statusTo: 'unblocked',
            actorId: actorId ?? null,
        });
    }
    async listBlocks(q) {
        const skip = (q.page - 1) * q.limit;
        const qb = this.abRepo
            .createQueryBuilder('ab')
            .leftJoinAndSelect('ab.user', 'u')
            .leftJoinAndSelect('ab.blockedBy', 'actor')
            .where('ab.status = :st', { st: 'active' });
        if (q.search) {
            qb.andWhere(`(ab.email ILIKE :s OR ab.reason ILIKE :s OR u.name ILIKE :s OR actor.name ILIKE :s)`, { s: `%${q.search}%` });
        }
        if (q.sortBy === 'userName') {
            qb.orderBy('u.name', q.sortOrder.toUpperCase());
        }
        else {
            qb.orderBy(`ab.${q.sortBy}`, q.sortOrder.toUpperCase());
        }
        qb.skip(skip).take(q.limit);
        const [rows, total] = await qb.getManyAndCount();
        return {
            data: rows,
            pagination: {
                page: q.page,
                limit: q.limit,
                total,
                totalPages: Math.ceil(total / q.limit),
                hasNextPage: q.page * q.limit < total,
                hasPreviousPage: q.page > 1,
            },
        };
    }
    async listHistory(q) {
        const skip = (q.page - 1) * q.limit;
        const qb = this.logRepo
            .createQueryBuilder('l')
            .leftJoinAndSelect('l.user', 'u')
            .leftJoinAndSelect('l.actor', 'actor');
        if (q.search) {
            qb.where(`(l.email ILIKE :s OR l.reason ILIKE :s OR u.name ILIKE :s OR actor.name ILIKE :s)`, { s: `%${q.search}%` });
        }
        qb.orderBy(`l.${q.sortBy}`, q.sortOrder.toUpperCase())
            .skip(skip)
            .take(q.limit);
        const [rows, total] = await qb.getManyAndCount();
        return {
            data: rows,
            pagination: {
                page: q.page,
                limit: q.limit,
                total,
                totalPages: Math.ceil(total / q.limit),
                hasNextPage: q.page * q.limit < total,
                hasPreviousPage: q.page > 1,
            },
        };
    }
};
exports.AccountBlockService = AccountBlockService;
exports.AccountBlockService = AccountBlockService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(account_block_entity_1.AccountBlock)),
    __param(2, (0, typeorm_1.InjectRepository)(account_block_log_entity_1.AccountBlockLog)),
    __metadata("design:paramtypes", [redis_service_1.RedisService,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AccountBlockService);
//# sourceMappingURL=account-block.service.js.map