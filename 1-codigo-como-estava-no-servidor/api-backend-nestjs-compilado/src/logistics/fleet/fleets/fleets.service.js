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
exports.FleetsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const node_crypto_1 = require("node:crypto");
const fleet_entity_1 = require("./entities/fleet.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
const fleet_carrier_entity_1 = require("../carriers/entities/fleet-carrier.entity");
let FleetsService = class FleetsService {
    constructor(fleetRepo, carrierRepo, userRepo) {
        this.fleetRepo = fleetRepo;
        this.carrierRepo = carrierRepo;
        this.userRepo = userRepo;
    }
    async requesterCompanyId(requesterId) {
        const me = await this.userRepo.findOne({
            where: { id: requesterId, deletedAt: null },
            select: { companyId: true },
        });
        return me?.companyId ?? null;
    }
    validateTypeCarrier(type, carrierId) {
        if (type === fleet_entity_1.FleetType.OWN && carrierId) {
            throw new common_1.BadRequestException('Frota propria nao pode ter transportador vinculado.');
        }
        if (type === fleet_entity_1.FleetType.THIRD_PARTY && !carrierId) {
            throw new common_1.BadRequestException('Frota de terceiros deve possuir transportador vinculado.');
        }
    }
    contractIsActive(carrier) {
        const now = new Date();
        const start = carrier.contractStartDate
            ? new Date(`${carrier.contractStartDate}T00:00:00.000Z`)
            : null;
        const end = carrier.contractEndDate
            ? new Date(`${carrier.contractEndDate}T23:59:59.999Z`)
            : null;
        if (!start)
            return false;
        if (start.getTime() > now.getTime())
            return false;
        if (end && end.getTime() < now.getTime())
            return false;
        return true;
    }
    async validateThirdPartyCarrier(companyId, carrierId, status) {
        if (!carrierId)
            return;
        const carrier = await this.carrierRepo.findOne({
            where: { id: carrierId, companyId, deletedAt: null },
        });
        if (!carrier) {
            throw new common_1.BadRequestException('Transportador nao encontrado para a empresa atual.');
        }
        if (carrier.status === fleet_carrier_entity_1.FleetCarrierStatus.BLOCKED) {
            throw new common_1.BadRequestException('Transportador bloqueado nao pode operar frota de terceiros.');
        }
        if (status === fleet_entity_1.FleetStatus.OPERATIONAL && !this.contractIsActive(carrier)) {
            throw new common_1.BadRequestException('Transportador terceiro precisa de contrato ativo para operacao.');
        }
    }
    async create(data, requesterId) {
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException('Usuario sem empresa vinculada.');
        }
        this.validateTypeCarrier(data.type, data.carrierId ?? null);
        if (data.type === fleet_entity_1.FleetType.THIRD_PARTY) {
            await this.validateThirdPartyCarrier(companyId, data.carrierId ?? null, data.status);
        }
        try {
            const fleet = this.fleetRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                name: data.name,
                type: data.type,
                carrierId: data.type === fleet_entity_1.FleetType.OWN ? null : (data.carrierId ?? null),
                status: data.status,
                description: data.description ?? null,
            });
            const row = await this.fleetRepo.save(fleet);
            return { message: 'Frota cadastrada com sucesso.', data: row };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException('Ja existe frota com este nome para a empresa.');
            }
            throw error;
        }
    }
    async list(query, requesterId) {
        const { page = 1, limit = 10, name, type, status, carrierId, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.fleetRepo
            .createQueryBuilder('f')
            .leftJoinAndSelect('f.carrier', 'carrier')
            .where('f.deletedAt IS NULL');
        if (companyId)
            qb.andWhere('f.companyId = :cid', { cid: companyId });
        if (name)
            qb.andWhere('f.name ILIKE :name', { name: `%${name}%` });
        if (type)
            qb.andWhere('f.type = :type', { type });
        if (status)
            qb.andWhere('f.status = :status', { status });
        if (carrierId) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('f.carrierId = :carrierId', { carrierId });
            }));
        }
        const orderMap = {
            createdAt: 'f.createdAt',
            name: 'f.name',
            status: 'f.status',
            type: 'f.type',
        };
        qb.orderBy(orderMap[sortBy] ?? 'f.createdAt', sortOrder.toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            message: rows.length ? 'Frotas listadas.' : 'Nenhuma frota encontrada.',
            data: rows,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        };
    }
    async findOne(id, requesterId) {
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const row = await this.fleetRepo.findOne({ where, relations: ['carrier'] });
        if (!row)
            throw new common_1.NotFoundException('Frota nao encontrada.');
        return { message: 'Frota encontrada.', data: row };
    }
    async update(id, data, requesterId) {
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.fleetRepo.findOne({ where });
        if (!existing)
            throw new common_1.NotFoundException('Frota nao encontrada.');
        const nextType = data.type ?? existing.type;
        const nextCarrierId = typeof data.carrierId === 'undefined'
            ? existing.carrierId
            : data.carrierId;
        const nextStatus = data.status ?? existing.status;
        this.validateTypeCarrier(nextType, nextCarrierId ?? null);
        if (nextType === fleet_entity_1.FleetType.THIRD_PARTY) {
            await this.validateThirdPartyCarrier(companyId, nextCarrierId ?? null, nextStatus);
        }
        try {
            await this.fleetRepo.update({ id: existing.id }, {
                name: data.name ?? existing.name,
                type: nextType,
                carrierId: nextType === fleet_entity_1.FleetType.OWN ? null : (nextCarrierId ?? null),
                status: nextStatus,
                description: typeof data.description === 'undefined'
                    ? existing.description
                    : (data.description ?? null),
            });
            const updated = await this.fleetRepo.findOne({
                where: { id },
                relations: ['carrier'],
            });
            return { message: 'Frota atualizada.', data: updated };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException('Ja existe frota com este nome para a empresa.');
            }
            throw error;
        }
    }
    async remove(id, requesterId) {
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.fleetRepo.findOne({ where });
        if (!existing)
            throw new common_1.NotFoundException('Frota nao encontrada.');
        await this.fleetRepo.update({ id }, { deletedAt: new Date() });
        return { message: 'Frota removida com sucesso.' };
    }
};
exports.FleetsService = FleetsService;
exports.FleetsService = FleetsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_entity_1.Fleet)),
    __param(1, (0, typeorm_1.InjectRepository)(fleet_carrier_entity_1.FleetCarrier)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], FleetsService);
//# sourceMappingURL=fleets.service.js.map