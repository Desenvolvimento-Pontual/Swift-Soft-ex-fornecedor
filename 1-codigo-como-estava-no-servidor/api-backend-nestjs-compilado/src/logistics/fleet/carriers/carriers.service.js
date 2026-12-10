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
exports.CarriersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const node_crypto_1 = require("node:crypto");
const fleet_carrier_entity_1 = require("./entities/fleet-carrier.entity");
const user_entity_1 = require("../../../administration/users/user.entity");
let CarriersService = class CarriersService {
    constructor(carrierRepo, userRepo) {
        this.carrierRepo = carrierRepo;
        this.userRepo = userRepo;
    }
    sanitizeDigits(value) {
        return value.replace(/\D/g, '');
    }
    assertCnpj(value) {
        if (this.sanitizeDigits(value).length !== 14) {
            throw new common_1.BadRequestException('CNPJ invalido.');
        }
    }
    assertRntrc(value) {
        const digits = this.sanitizeDigits(value);
        if (digits.length < 8 || digits.length > 12) {
            throw new common_1.BadRequestException('RNTRC invalido.');
        }
    }
    ensureContractRange(start, end) {
        if (start && end && new Date(end).getTime() < new Date(start).getTime()) {
            throw new common_1.BadRequestException('Data final do contrato deve ser maior ou igual a data inicial.');
        }
    }
    async requesterCompanyId(requesterId) {
        const me = await this.userRepo.findOne({
            where: { id: requesterId, deletedAt: null },
            select: { companyId: true },
        });
        return me?.companyId ?? null;
    }
    async create(data, requesterId) {
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException('Usuario sem empresa vinculada.');
        }
        this.assertCnpj(data.cnpj);
        this.assertRntrc(data.rntrc);
        this.ensureContractRange(data.contractStartDate, data.contractEndDate);
        try {
            const carrier = this.carrierRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                companyId,
                razaoSocial: data.razaoSocial,
                cnpj: this.sanitizeDigits(data.cnpj),
                rntrc: this.sanitizeDigits(data.rntrc),
                status: data.status,
                contractStartDate: data.contractStartDate ?? null,
                contractEndDate: data.contractEndDate ?? null,
                contactInfo: data.contactInfo ?? null,
                description: data.description ?? null,
            });
            const row = await this.carrierRepo.save(carrier);
            return { message: 'Transportador cadastrado com sucesso.', data: row };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException('CNPJ ou RNTRC ja cadastrado para a empresa.');
            }
            throw error;
        }
    }
    async list(query, requesterId) {
        const { page = 1, limit = 10, razaoSocial, cnpj, rntrc, status, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const companyId = await this.requesterCompanyId(requesterId);
        const qb = this.carrierRepo
            .createQueryBuilder('fc')
            .where('fc.deletedAt IS NULL');
        if (companyId)
            qb.andWhere('fc.companyId = :cid', { cid: companyId });
        if (razaoSocial) {
            qb.andWhere('fc.razaoSocial ILIKE :razaoSocial', {
                razaoSocial: `%${razaoSocial}%`,
            });
        }
        if (cnpj) {
            qb.andWhere('fc.cnpj ILIKE :cnpj', {
                cnpj: `%${this.sanitizeDigits(cnpj)}%`,
            });
        }
        if (rntrc) {
            qb.andWhere('fc.rntrc ILIKE :rntrc', {
                rntrc: `%${this.sanitizeDigits(rntrc)}%`,
            });
        }
        if (status) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('fc.status = :status', { status });
            }));
        }
        const orderMap = {
            createdAt: 'fc.createdAt',
            razaoSocial: 'fc.razaoSocial',
            status: 'fc.status',
        };
        qb.orderBy(orderMap[sortBy] ?? 'fc.createdAt', sortOrder.toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        return {
            message: rows.length
                ? 'Transportadores listados.'
                : 'Nenhum transportador encontrado.',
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
        const row = await this.carrierRepo.findOne({ where });
        if (!row)
            throw new common_1.NotFoundException('Transportador nao encontrado.');
        return { message: 'Transportador encontrado.', data: row };
    }
    async update(id, data, requesterId) {
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.carrierRepo.findOne({ where });
        if (!existing)
            throw new common_1.NotFoundException('Transportador nao encontrado.');
        if (typeof data.cnpj !== 'undefined')
            this.assertCnpj(data.cnpj);
        if (typeof data.rntrc !== 'undefined')
            this.assertRntrc(data.rntrc);
        this.ensureContractRange(typeof data.contractStartDate === 'undefined'
            ? existing.contractStartDate
            : (data.contractStartDate ?? null), typeof data.contractEndDate === 'undefined'
            ? existing.contractEndDate
            : (data.contractEndDate ?? null));
        try {
            await this.carrierRepo.update({ id: existing.id }, {
                razaoSocial: data.razaoSocial ?? existing.razaoSocial,
                cnpj: typeof data.cnpj === 'undefined'
                    ? existing.cnpj
                    : this.sanitizeDigits(data.cnpj),
                rntrc: typeof data.rntrc === 'undefined'
                    ? existing.rntrc
                    : this.sanitizeDigits(data.rntrc),
                status: data.status ?? existing.status,
                contractStartDate: typeof data.contractStartDate === 'undefined'
                    ? existing.contractStartDate
                    : (data.contractStartDate ?? null),
                contractEndDate: typeof data.contractEndDate === 'undefined'
                    ? existing.contractEndDate
                    : (data.contractEndDate ?? null),
                contactInfo: typeof data.contactInfo === 'undefined'
                    ? existing.contactInfo
                    : (data.contactInfo ?? null),
                description: typeof data.description === 'undefined'
                    ? existing.description
                    : (data.description ?? null),
            });
            const updated = await this.carrierRepo.findOne({ where: { id } });
            return { message: 'Transportador atualizado.', data: updated };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException('CNPJ ou RNTRC ja cadastrado para a empresa.');
            }
            throw error;
        }
    }
    async remove(id, requesterId) {
        const companyId = await this.requesterCompanyId(requesterId);
        const where = { id, deletedAt: null };
        if (companyId)
            where.companyId = companyId;
        const existing = await this.carrierRepo.findOne({ where });
        if (!existing)
            throw new common_1.NotFoundException('Transportador nao encontrado.');
        await this.carrierRepo.update({ id }, { deletedAt: new Date() });
        return { message: 'Transportador removido com sucesso.' };
    }
};
exports.CarriersService = CarriersService;
exports.CarriersService = CarriersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(fleet_carrier_entity_1.FleetCarrier)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], CarriersService);
//# sourceMappingURL=carriers.service.js.map