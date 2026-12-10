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
exports.StagesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const stage_entity_1 = require("./stage.entity");
let StagesService = class StagesService {
    constructor(stageRepo) {
        this.stageRepo = stageRepo;
    }
    async create(dto) {
        const entity = this.stageRepo.create({
            name: dto.name,
            description: typeof dto.description === 'undefined' ? null : dto.description,
            color: typeof dto.color === 'undefined' ? null : (dto.color ?? null),
            order: typeof dto.order === 'number' ? dto.order : 0,
            funnelId: typeof dto.funnelId === 'undefined' ? null : (dto.funnelId ?? null),
        });
        const saved = await this.stageRepo.save(entity);
        return {
            message: 'Etapa criada com sucesso.',
            data: { ...saved, displayLabel: `Etapa ${saved.order} - ${saved.name}` },
        };
    }
    async findAll(query) {
        const page = Math.max(1, Number(query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
        const skip = (page - 1) * limit;
        const search = (query.search ?? '').trim();
        const qb = this.stageRepo
            .createQueryBuilder('s')
            .where('s.deletedAt IS NULL');
        if (query.funnelId) {
            qb.andWhere('s.funnelId = :funnelId', { funnelId: query.funnelId });
        }
        if (search) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('s.name ILIKE :s', { s: `%${search}%` });
            }));
        }
        qb.orderBy('s.order', 'ASC')
            .addOrderBy('s.createdAt', 'DESC')
            .skip(skip)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        const data = rows.map((s) => ({
            ...s,
            displayLabel: `Etapa ${s.order} - ${s.name}`,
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
        const row = await this.stageRepo.findOne({
            where: { id, deletedAt: null },
        });
        if (!row) {
            throw new common_1.NotFoundException('Etapa não encontrada.');
        }
        return {
            ...row,
            displayLabel: `Etapa ${row.order} - ${row.name}`,
        };
    }
    async update(id, dto) {
        const existing = await this.stageRepo.findOne({
            where: { id, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Etapa não encontrada.');
        }
        await this.stageRepo.update({ id }, {
            name: dto.name ?? existing.name,
            description: typeof dto.description === 'undefined'
                ? existing.description
                : (dto.description ?? null),
            color: typeof dto.color === 'undefined'
                ? existing.color
                : (dto.color ?? null),
            order: typeof dto.order === 'number' ? dto.order : (existing.order ?? 0),
            funnelId: typeof dto.funnelId === 'undefined'
                ? existing.funnelId
                : (dto.funnelId ?? null),
        });
        const updated = await this.stageRepo.findOne({ where: { id } });
        return {
            message: 'Etapa atualizada com sucesso.',
            data: updated
                ? {
                    ...updated,
                    displayLabel: `Etapa ${updated.order} - ${updated.name}`,
                }
                : updated,
        };
    }
    async softDelete(id) {
        const existing = await this.stageRepo.findOne({
            where: { id, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Etapa não encontrada.');
        }
        await this.stageRepo.update({ id }, { deletedAt: new Date() });
        return { message: 'Etapa removida (soft delete) com sucesso.' };
    }
    async remove(id) {
        const existing = await this.stageRepo.findOne({ where: { id } });
        if (!existing) {
            throw new common_1.NotFoundException('Etapa não encontrada.');
        }
        await this.stageRepo.delete({ id });
        return { message: 'Etapa removida definitivamente com sucesso.' };
    }
};
exports.StagesService = StagesService;
exports.StagesService = StagesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(stage_entity_1.Stage)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], StagesService);
//# sourceMappingURL=stages.service.js.map