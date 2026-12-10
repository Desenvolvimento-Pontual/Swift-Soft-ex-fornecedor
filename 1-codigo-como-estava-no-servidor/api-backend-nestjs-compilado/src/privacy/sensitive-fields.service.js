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
exports.SensitiveFieldsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const redis_service_1 = require("../_common/redis/redis.service");
const roles_service_1 = require("../administration/roles/roles.service");
const sensitive_field_entity_1 = require("./sensitive-field.entity");
let SensitiveFieldsService = class SensitiveFieldsService {
    constructor(sensitiveFieldRepo, redis, roles) {
        this.sensitiveFieldRepo = sensitiveFieldRepo;
        this.redis = redis;
        this.roles = roles;
        this.ENTITY_PII_READ_RULE = {
            User: 'users.read.pii',
        };
        this.ENTITY_PII_WRITE_RULE = {
            User: 'users.write.pii',
        };
    }
    cacheKey(entity, companyId) {
        return `privacy:sf:${entity}:${companyId ?? 'global'}`;
    }
    effectiveCacheKey(entity, companyId) {
        return `privacy:sf:effective:${entity}:${companyId ?? 'global'}`;
    }
    async list(q) {
        const queryBuilder = this.sensitiveFieldRepo
            .createQueryBuilder('sf')
            .where('sf.deletedAt IS NULL');
        if (q.entity) {
            queryBuilder.andWhere('sf.entity = :entity', { entity: q.entity });
        }
        if (q.companyId) {
            queryBuilder.andWhere('sf.companyId = :companyId', {
                companyId: q.companyId,
            });
        }
        if (typeof q.active === 'boolean') {
            queryBuilder.andWhere('sf.active = :active', { active: q.active });
        }
        if (q.search) {
            queryBuilder.andWhere('(sf.moduleName ILIKE :search OR sf.label ILIKE :search OR sf.entity ILIKE :search OR sf.field ILIKE :search)', { search: `%${q.search}%` });
        }
        const [rows, total] = await Promise.all([
            queryBuilder
                .skip((q.page - 1) * q.limit)
                .take(q.limit)
                .orderBy('sf.createdAt', 'DESC')
                .getMany(),
            queryBuilder.getCount(),
        ]);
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
    async getOne(id) {
        const row = await this.sensitiveFieldRepo.findOne({
            where: { id, deletedAt: null },
        });
        if (!row)
            throw new common_1.NotFoundException('Sensitive field not found');
        return { data: row };
    }
    async create(data) {
        if (!data.companyId) {
            const exists = await this.sensitiveFieldRepo.findOne({
                where: {
                    entity: data.entity,
                    field: data.field,
                    companyId: null,
                    deletedAt: null,
                },
            });
            if (exists)
                throw new common_1.ConflictException('Campo global já definido para esta entidade/field.');
        }
        else {
            const exists = await this.sensitiveFieldRepo.findOne({
                where: {
                    entity: data.entity,
                    field: data.field,
                    companyId: data.companyId,
                    deletedAt: null,
                },
            });
            if (exists)
                throw new common_1.ConflictException('Campo já definido para esta empresa.');
        }
        const createData = {
            entity: data.entity,
            field: data.field,
            moduleName: data.moduleName || null,
            label: data.label,
            description: data.description,
            readRule: data.readRule,
            writeRule: data.writeRule,
            active: data.active,
            companyId: data.companyId || null,
        };
        const row = await this.sensitiveFieldRepo.save(createData);
        await this.redis.del(this.cacheKey(row.entity, row.companyId));
        await this.redis.del(this.effectiveCacheKey(row.entity, row.companyId));
        return { data: row };
    }
    async update(id, data) {
        const prev = await this.sensitiveFieldRepo.findOneOrFail({
            where: { id, deletedAt: null },
        });
        const row = await this.sensitiveFieldRepo.save({
            ...prev,
            ...data,
        });
        await this.redis.del(this.cacheKey(prev.entity, prev.companyId));
        await this.redis.del(this.effectiveCacheKey(prev.entity, prev.companyId));
        if (prev.entity !== row.entity || prev.companyId !== row.companyId) {
            await this.redis.del(this.cacheKey(row.entity, row.companyId));
            await this.redis.del(this.effectiveCacheKey(row.entity, row.companyId));
        }
        return { data: row };
    }
    async remove(id) {
        const prev = await this.sensitiveFieldRepo.findOneOrFail({
            where: { id, deletedAt: null },
        });
        await this.sensitiveFieldRepo.softDelete(id);
        await this.redis.del(this.cacheKey(prev.entity, prev.companyId));
        await this.redis.del(this.effectiveCacheKey(prev.entity, prev.companyId));
        return { ok: true };
    }
    async getActiveMap(entity, companyId) {
        const eff = await this.getEffectiveMap(entity, companyId);
        const active = {};
        for (const [field, cfg] of Object.entries(eff)) {
            if (cfg.active)
                active[field] = {
                    readRule: cfg.readRule ?? null,
                    writeRule: cfg.writeRule ?? null,
                };
        }
        return active;
    }
    async getEffectiveMap(entity, companyId) {
        const key = this.effectiveCacheKey(entity, companyId);
        const cached = await this.redis.get(key);
        if (cached)
            return JSON.parse(cached);
        const query = this.sensitiveFieldRepo
            .createQueryBuilder('sf')
            .where('sf.entity = :entity', { entity })
            .andWhere('sf.deletedAt IS NULL')
            .andWhere('(sf.companyId IS NULL OR sf.companyId = :companyId)', {
            companyId: companyId || null,
        })
            .orderBy('sf.companyId', 'ASC')
            .addOrderBy('sf.createdAt', 'ASC');
        const rows = await query.getMany();
        const map = {};
        for (const r of rows) {
            map[r.field] = {
                active: !!r.active,
                readRule: r.readRule ?? null,
                writeRule: r.writeRule ?? null,
            };
        }
        await this.redis.set(key, JSON.stringify(map), 60);
        return map;
    }
    async getAllowedFields(entity, requesterId, companyId, access = 'read', targetUserId) {
        const effective = await this.getEffectiveMap(entity, companyId);
        const map = {};
        for (const [field, cfg] of Object.entries(effective)) {
            if (cfg.active)
                map[field] = {
                    readRule: cfg.readRule ?? null,
                    writeRule: cfg.writeRule ?? null,
                };
        }
        const rules = await this.roles.getUserRules(requesterId);
        const out = new Set();
        const SUPER_RULE = process.env.SUPER_RULE ?? 'administrator';
        if (rules.includes(SUPER_RULE)) {
            for (const field of Object.keys(map)) {
                out.add(field);
            }
            return out;
        }
        const isOwnData = targetUserId && requesterId === targetUserId;
        if (isOwnData && access === 'read') {
            for (const field of Object.keys(map))
                out.add(field);
            return out;
        }
        for (const [field, cfg] of Object.entries(map)) {
            const entityGate = access === 'read'
                ? this.ENTITY_PII_READ_RULE[entity]
                : this.ENTITY_PII_WRITE_RULE[entity];
            const required = entityGate ?? (access === 'read' ? cfg.readRule : cfg.writeRule);
            if (!required || rules.includes(required)) {
                out.add(field);
            }
        }
        return out;
    }
    async sanitizeWritePayload(entity, payload, requesterId, companyId) {
        const rules = await this.roles.getUserRules(requesterId);
        const SUPER_RULE = process.env.SUPER_RULE ?? 'administrator';
        if (rules.includes(SUPER_RULE)) {
            return payload;
        }
        const allowed = await this.getAllowedFields(entity, requesterId, companyId, 'write');
        const map = await this.getActiveMap(entity, companyId);
        const clone = { ...payload };
        for (const key of Object.keys(map)) {
            if (!allowed.has(key))
                delete clone[key];
        }
        return clone;
    }
};
exports.SensitiveFieldsService = SensitiveFieldsService;
exports.SensitiveFieldsService = SensitiveFieldsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(sensitive_field_entity_1.SensitiveField)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        redis_service_1.RedisService,
        roles_service_1.RolesService])
], SensitiveFieldsService);
//# sourceMappingURL=sensitive-fields.service.js.map