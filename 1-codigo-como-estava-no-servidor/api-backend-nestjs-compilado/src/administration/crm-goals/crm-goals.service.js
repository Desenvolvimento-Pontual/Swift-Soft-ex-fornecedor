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
exports.CrmGoalsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crm_goal_entity_1 = require("./entities/crm-goal.entity");
const product_entity_1 = require("../products/product.entity");
const audit_service_1 = require("../../audit/audit.service");
const user_entity_1 = require("../users/user.entity");
let CrmGoalsService = class CrmGoalsService {
    constructor(goalRepo, productRepo, userRepo, audit) {
        this.goalRepo = goalRepo;
        this.productRepo = productRepo;
        this.userRepo = userRepo;
        this.audit = audit;
    }
    directionByMetric(metricKey) {
        if (metricKey === crm_goal_entity_1.CrmGoalMetricKey.INADIMPLENCIA_MAXIMA) {
            return crm_goal_entity_1.CrmGoalDirection.LOWER_IS_BETTER;
        }
        return crm_goal_entity_1.CrmGoalDirection.HIGHER_IS_BETTER;
    }
    normalizeScopeRef(scopeType, scopeRef) {
        const ref = typeof scopeRef === 'string' ? scopeRef.trim() : '';
        if (scopeType === crm_goal_entity_1.CrmGoalScopeType.GLOBAL)
            return null;
        return ref || null;
    }
    async validateScopeRef(scopeType, scopeRef) {
        if (scopeType === crm_goal_entity_1.CrmGoalScopeType.PRODUCT && scopeRef) {
            const exists = await this.productRepo.findOne({
                where: { id: scopeRef },
            });
            if (!exists) {
                throw new common_1.BadRequestException('Produto informado em scopeRef não existe.');
            }
        }
    }
    async assertNoOverlap(params) {
        if (!params.isActive)
            return;
        const qb = this.goalRepo
            .createQueryBuilder('g')
            .where('g.metricKey = :metricKey', { metricKey: params.metricKey })
            .andWhere('g.scopeType = :scopeType', { scopeType: params.scopeType })
            .andWhere("COALESCE(g.scopeRef, '') = COALESCE(:scopeRef, '')", {
            scopeRef: params.scopeRef,
        })
            .andWhere('g.isActive = true')
            .andWhere('g.periodStart <= :periodEnd', { periodEnd: params.periodEnd })
            .andWhere('g.periodEnd >= :periodStart', {
            periodStart: params.periodStart,
        });
        if (params.excludeId) {
            qb.andWhere('g.id != :excludeId', { excludeId: params.excludeId });
        }
        const conflict = await qb.getOne();
        if (conflict) {
            throw new common_1.BadRequestException('Já existe meta ativa com mesma métrica/escopo e período sobreposto.');
        }
    }
    async create(dto, userId) {
        const scopeRef = this.normalizeScopeRef(dto.scopeType, dto.scopeRef);
        const direction = dto.direction ?? this.directionByMetric(dto.metricKey);
        const isActive = dto.isActive ?? true;
        await this.validateScopeRef(dto.scopeType, scopeRef);
        await this.assertNoOverlap({
            metricKey: dto.metricKey,
            scopeType: dto.scopeType,
            scopeRef,
            periodStart: dto.periodStart,
            periodEnd: dto.periodEnd,
            isActive,
        });
        const entity = this.goalRepo.create({
            ...dto,
            scopeRef,
            targetValue: String(dto.targetValue),
            direction,
            isActive,
        });
        const saved = await this.goalRepo.save(entity);
        await this.audit.record({
            userId,
            action: 'CREATE',
            entity: 'crm_goal',
            entityId: saved.id,
            before: null,
            after: {
                ...saved,
                _audit: { reason: 'Criação de meta' },
            },
        });
        return { message: 'Meta CRM criada com sucesso.', data: saved };
    }
    async list(query) {
        const page = Math.max(1, Number(query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
        const skip = (page - 1) * limit;
        const qb = this.goalRepo
            .createQueryBuilder('g')
            .orderBy('g.createdAt', 'DESC')
            .skip(skip)
            .take(limit);
        if (query.metricKey) {
            qb.andWhere('g.metricKey = :metricKey', { metricKey: query.metricKey });
        }
        if (typeof query.isActive !== 'undefined') {
            qb.andWhere('g.isActive = :isActive', { isActive: query.isActive });
        }
        const [data, total] = await qb.getManyAndCount();
        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNext: page * limit < total,
                hasPrev: page > 1,
            },
        };
    }
    async update(id, payload, userId) {
        const dto = payload.changes;
        const existing = await this.goalRepo.findOne({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Meta CRM não encontrada.');
        const before = { ...existing };
        const metricKey = dto.metricKey ?? existing.metricKey;
        const scopeType = dto.scopeType ?? existing.scopeType;
        const scopeRef = this.normalizeScopeRef(scopeType, typeof dto.scopeRef === 'undefined'
            ? existing.scopeRef
            : (dto.scopeRef ?? null));
        const periodStart = dto.periodStart ?? existing.periodStart;
        const periodEnd = dto.periodEnd ?? existing.periodEnd;
        const isActive = dto.isActive ?? existing.isActive;
        const direction = dto.direction ?? existing.direction ?? this.directionByMetric(metricKey);
        await this.validateScopeRef(scopeType, scopeRef);
        await this.assertNoOverlap({
            metricKey,
            scopeType,
            scopeRef,
            periodStart,
            periodEnd,
            excludeId: id,
            isActive,
        });
        await this.goalRepo.update({ id }, {
            ...dto,
            metricKey,
            scopeType,
            scopeRef,
            periodStart,
            periodEnd,
            direction,
            isActive,
            targetValue: typeof dto.targetValue === 'number'
                ? String(dto.targetValue)
                : undefined,
        });
        const updated = await this.goalRepo.findOne({ where: { id } });
        await this.audit.record({
            userId,
            action: 'UPDATE',
            entity: 'crm_goal',
            entityId: id,
            before,
            after: {
                ...updated,
                _audit: { reason: payload.reason },
            },
        });
        return { message: 'Meta CRM atualizada com sucesso.', data: updated };
    }
    async remove(id, payload, userId) {
        const existing = await this.goalRepo.findOne({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Meta CRM não encontrada.');
        await this.goalRepo.delete({ id });
        await this.audit.record({
            userId,
            action: 'DELETE',
            entity: 'crm_goal',
            entityId: id,
            before: existing,
            after: {
                _audit: { reason: payload.reason },
            },
        });
        return { message: 'Meta CRM removida com sucesso.' };
    }
    async history(id, query) {
        const existing = await this.goalRepo.findOne({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Meta CRM não encontrada.');
        const result = await this.audit.listByEntity({
            entity: 'crm_goal',
            entityId: id,
            page: query.page,
            limit: query.limit,
        });
        const userIds = Array.from(new Set(result.data
            .map((item) => item.userId)
            .filter((value) => !!value)));
        const users = userIds.length > 0
            ? await this.userRepo.find({
                where: { id: (0, typeorm_2.In)(userIds) },
                select: { id: true, name: true },
            })
            : [];
        const userMap = new Map(users.map((u) => [u.id, u.name]));
        return {
            data: result.data.map((item) => ({
                action: item.action,
                at: item.createdAt,
                userId: item.userId,
                userName: item.userId ? (userMap.get(item.userId) ?? null) : null,
                reason: item.after?._audit?.reason ??
                    item.before?._audit?.reason ??
                    null,
            })),
            pagination: result.pagination,
        };
    }
};
exports.CrmGoalsService = CrmGoalsService;
exports.CrmGoalsService = CrmGoalsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(crm_goal_entity_1.CrmGoal)),
    __param(1, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_service_1.AuditService])
], CrmGoalsService);
//# sourceMappingURL=crm-goals.service.js.map