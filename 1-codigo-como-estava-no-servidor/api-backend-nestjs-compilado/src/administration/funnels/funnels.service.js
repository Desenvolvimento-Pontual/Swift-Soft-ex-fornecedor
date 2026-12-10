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
exports.FunnelsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const funnels_entity_1 = require("./funnels.entity");
const audit_service_1 = require("../../audit/audit.service");
const user_entity_1 = require("../users/user.entity");
const stage_entity_1 = require("../stages/stage.entity");
let FunnelsService = class FunnelsService {
    constructor(funnelRepo, userRepo, stageRepo, audit) {
        this.funnelRepo = funnelRepo;
        this.userRepo = userRepo;
        this.stageRepo = stageRepo;
        this.audit = audit;
    }
    async create(dto, createdById) {
        const entity = this.funnelRepo.create({
            name: dto.name,
            description: typeof dto.description === 'undefined' ? null : dto.description,
            color: typeof dto.color === 'undefined' ? null : (dto.color ?? null),
            team: typeof dto.team === 'undefined' ? null : (dto.team ?? null),
        });
        const saved = await this.funnelRepo.save(entity);
        await this.audit.record({
            userId: createdById ?? null,
            action: 'CREATE',
            entity: 'funnel',
            entityId: saved.id,
            before: null,
            after: saved,
        });
        return { message: 'Funnel criado com sucesso.', data: saved };
    }
    async findAll(query) {
        const page = Math.max(1, Number(query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
        const skip = (page - 1) * limit;
        const search = (query.search ?? '').trim();
        const qb = this.funnelRepo
            .createQueryBuilder('f')
            .where('f.deletedAt IS NULL');
        if (search) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('f.name ILIKE :s', { s: `%${search}%` });
            }));
        }
        qb.orderBy('f.createdAt', 'DESC').skip(skip).take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        const funnelIds = rows.map((f) => f.id);
        const counts = funnelIds.length > 0
            ? await this.stageRepo
                .createQueryBuilder('s')
                .select('s.funnelId', 'funnelId')
                .addSelect('COUNT(*)', 'count')
                .where('s.deletedAt IS NULL')
                .andWhere('s.funnelId IN (:...ids)', { ids: funnelIds })
                .groupBy('s.funnelId')
                .getRawMany()
            : [];
        const countMap = new Map(counts.map((c) => [
            c.funnelId ?? c.funnel_id,
            Number(c.count),
        ]));
        const data = rows.map((f) => ({
            ...f,
            stagesCount: countMap.get(f.id) ?? 0,
        }));
        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page * limit < total,
                hasPrev: page > 1,
            },
        };
    }
    async findOne(id) {
        const row = await this.funnelRepo.findOne({
            where: { id, deletedAt: null },
        });
        if (!row) {
            throw new common_1.NotFoundException('Funnel não encontrado.');
        }
        const stages = await this.stageRepo.find({
            where: { funnelId: id, deletedAt: null },
            order: { order: 'ASC' },
        });
        const stagesWithLabel = stages.map((s) => ({
            ...s,
            displayLabel: `Etapa ${s.order} - ${s.name}`,
        }));
        return {
            ...row,
            stagesCount: stages.length,
            stages: stagesWithLabel,
        };
    }
    async listStagesByFunnelId(funnelId) {
        const funnel = await this.funnelRepo.findOne({
            where: { id: funnelId, deletedAt: null },
        });
        if (!funnel) {
            throw new common_1.NotFoundException('Funnel não encontrado.');
        }
        const stages = await this.stageRepo.find({
            where: { funnelId, deletedAt: null },
            order: { order: 'ASC' },
        });
        return {
            data: stages.map((s) => ({
                ...s,
                displayLabel: `Etapa ${s.order} - ${s.name}`,
            })),
            stagesCount: stages.length,
        };
    }
    async update(id, dto, requesterId) {
        const existing = await this.funnelRepo.findOne({
            where: { id, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Funnel não encontrado.');
        }
        const before = { ...existing };
        const payload = {};
        if (dto.name !== undefined) {
            payload.name = dto.name.trim() || existing.name;
        }
        else {
            payload.name = existing.name;
        }
        if (dto.description !== undefined) {
            payload.description = dto.description === '' ? null : dto.description;
        }
        else {
            payload.description = existing.description;
        }
        if (dto.color !== undefined) {
            payload.color = dto.color === '' ? null : dto.color;
        }
        else {
            payload.color = existing.color;
        }
        if (dto.team !== undefined) {
            payload.team = dto.team === '' ? null : dto.team;
        }
        else {
            payload.team = existing.team;
        }
        await this.funnelRepo.update({ id }, payload);
        const updated = await this.funnelRepo.findOne({ where: { id } });
        await this.audit.record({
            userId: requesterId ?? null,
            action: 'UPDATE',
            entity: 'funnel',
            entityId: id,
            before,
            after: updated ?? undefined,
        });
        let lastChange = null;
        if (requesterId) {
            const history = await this.audit.listByEntity({
                entity: 'funnel',
                entityId: id,
                page: 1,
                limit: 1,
            });
            const last = history.data[0];
            if (last) {
                const u = await this.userRepo.findOne({
                    where: { id: last.userId ?? '' },
                    select: { name: true },
                });
                lastChange = {
                    userId: last.userId ?? null,
                    userName: u?.name ?? null,
                    at: last.createdAt,
                };
            }
        }
        return {
            message: 'Funnel atualizado com sucesso.',
            data: updated,
            lastChange,
        };
    }
    async softDelete(id, requesterId) {
        const existing = await this.funnelRepo.findOne({
            where: { id, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Funnel não encontrado.');
        }
        await this.funnelRepo.update({ id }, { deletedAt: new Date() });
        await this.audit.record({
            userId: requesterId ?? null,
            action: 'DELETE',
            entity: 'funnel',
            entityId: id,
            before: existing,
            after: { ...existing, deletedAt: new Date() },
        });
        return { message: 'Funnel removido (soft delete) com sucesso.' };
    }
    async remove(id, requesterId) {
        const existing = await this.funnelRepo.findOne({ where: { id } });
        if (!existing) {
            throw new common_1.NotFoundException('Funnel não encontrado.');
        }
        await this.funnelRepo.delete({ id });
        await this.audit.record({
            userId: requesterId ?? null,
            action: 'DELETE',
            entity: 'funnel',
            entityId: id,
            before: existing,
            after: null,
        });
        return { message: 'Funnel removido definitivamente com sucesso.' };
    }
    async history(params) {
        const existing = await this.funnelRepo.findOne({
            where: { id: params.id },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Funnel não encontrado.');
        }
        const result = await this.audit.listByEntity({
            entity: 'funnel',
            entityId: params.id,
            page: params.page,
            limit: params.limit,
        });
        const userIds = Array.from(new Set(result.data.map((l) => l.userId).filter((id) => !!id)));
        let users = [];
        if (userIds.length > 0) {
            users = await this.userRepo.find({
                where: { id: (0, typeorm_2.In)(userIds) },
                select: { id: true, name: true },
            });
        }
        const userMap = new Map(users.map((u) => [u.id, u.name]));
        return {
            data: result.data.map((l) => ({
                action: l.action,
                userId: l.userId ?? null,
                userName: l.userId ? (userMap.get(l.userId) ?? null) : null,
                at: l.createdAt,
            })),
            pagination: result.pagination,
        };
    }
};
exports.FunnelsService = FunnelsService;
exports.FunnelsService = FunnelsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(funnels_entity_1.Funnel)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(stage_entity_1.Stage)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_service_1.AuditService])
], FunnelsService);
//# sourceMappingURL=funnels.service.js.map