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
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const CustomerEntities = __importStar(require("./entities"));
const user_customer_entity_1 = require("../users/user-customer.entity");
const rxjs_1 = require("rxjs");
const negotiation_entity_1 = require("../negotiations/negotiation.entity");
let CustomersService = class CustomersService {
    constructor(customerRepo, customerPersonRepo, customerCompanyRepo, addressRepo, customerBranchRepo, companyPersonLinkRepo, userCustomerRepo, dataSource, httpService, i18n) {
        this.customerRepo = customerRepo;
        this.customerPersonRepo = customerPersonRepo;
        this.customerCompanyRepo = customerCompanyRepo;
        this.addressRepo = addressRepo;
        this.customerBranchRepo = customerBranchRepo;
        this.companyPersonLinkRepo = companyPersonLinkRepo;
        this.userCustomerRepo = userCustomerRepo;
        this.dataSource = dataSource;
        this.httpService = httpService;
        this.i18n = i18n;
    }
    onlyDigits(v) {
        return (v ?? '').replace(/\D+/g, '');
    }
    ensureCpf(v) {
        if (v === undefined || v === null || String(v).trim() === '') {
            throw new common_1.BadRequestException('CPF is required');
        }
        const d = this.onlyDigits(v);
        if (d.length !== 11)
            throw new common_1.BadRequestException('Invalid CPF (11 dígitos)');
        return d;
    }
    ensureCnpj(v) {
        if (!v)
            return undefined;
        const d = this.onlyDigits(v);
        if (d.length !== 14)
            throw new common_1.BadRequestException('Invalid CNPJ (14 dígitos)');
        return d;
    }
    parseDateFlexible(s) {
        if (!s)
            return null;
        const br = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (br) {
            const [, dd, mm, yyyy] = br;
            return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
        }
        const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (iso) {
            const [, yyyy, mm, dd] = iso;
            return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
        }
        throw new common_1.BadRequestException('Invalid date format (use DD/MM/YYYY or YYYY-MM-DD)');
    }
    async rethrowUniqueConflict(err, fallbackFieldPath, fieldValue) {
        const isDup = err instanceof typeorm_2.QueryFailedError &&
            err.driverError?.code === '23505';
        if (isDup ||
            (err instanceof Error && err.message.includes('duplicate key'))) {
            let field = fallbackFieldPath;
            if (/cpf/i.test(err.message))
                field = 'person.cpf';
            if (/cnpj/i.test(err.message))
                field = 'company.cnpj';
            const lang = nestjs_i18n_1.I18nContext.current()?.lang;
            const message = await this.i18n.translate('common.field_already_exists', {
                lang,
                args: { field: fieldValue || field },
            });
            throw new common_1.ConflictException({ message, field });
        }
        throw err;
    }
    async getOwnerByCustomerId(manager, customerId) {
        const c = await manager.findOne(CustomerEntities.Customer, {
            where: { id: customerId },
        });
        if (!c)
            throw new common_1.NotFoundException('Customer not found');
        if (c.kind === CustomerEntities.CustomerKind.PERSON) {
            const person = await manager.findOne(CustomerEntities.CustomerPerson, {
                where: { customerId },
            });
            if (!person)
                throw new common_1.NotFoundException('Person payload not found for this customer');
            return { kind: 'PERSON', person, company: null };
        }
        else {
            const company = await manager.findOne(CustomerEntities.CustomerCompany, {
                where: { customerId },
            });
            if (!company)
                throw new common_1.NotFoundException('Company payload not found for this customer');
            return { kind: 'COMPANY', person: null, company };
        }
    }
    async createCustomer(dto, createdById) {
        if (dto.kind === CustomerEntities.CustomerKind.PERSON && !dto.person) {
            throw new common_1.BadRequestException('person payload is required for kind=PERSON');
        }
        if (dto.kind === CustomerEntities.CustomerKind.COMPANY && !dto.company) {
            throw new common_1.BadRequestException('company payload is required for kind=COMPANY');
        }
        return this.dataSource.transaction(async (manager) => {
            const displayName = (dto.displayName ?? '').trim() ||
                (dto.kind === 'PERSON'
                    ? (dto.person.fullName ?? '').trim()
                    : (dto.company.legalName ?? '').trim());
            const customer = manager.create(CustomerEntities.Customer, {
                kind: dto.kind,
                displayName,
                createdById: createdById ?? null,
            });
            await manager.save(customer);
            if (dto.kind === CustomerEntities.CustomerKind.PERSON) {
                await this.createPersonUnder(manager, customer.id, dto.person);
            }
            else {
                await this.createCompanyUnder(manager, customer.id, dto.company);
            }
            if (createdById) {
                try {
                    await manager
                        .getRepository(user_customer_entity_1.UserCustomer)
                        .insert({ userId: createdById, customerId: customer.id });
                }
                catch {
                }
            }
            return this.includeCustomerTree(manager, customer.id);
        });
    }
    async assertNoCycleCustomer(manager, parentId, childId) {
        if (parentId === childId)
            throw new common_1.BadRequestException('Customer cannot be its own branch');
        let cursor = parentId;
        while (cursor) {
            if (cursor === childId) {
                throw new common_1.BadRequestException('Hierarchy cycle detected (customer branches)');
            }
            const up = await manager.findOne(CustomerEntities.CustomerBranch, {
                where: { childId: cursor },
                select: { parentId: true },
            });
            cursor = up?.parentId ?? null;
        }
    }
    async getCustomer(id, opts) {
        const exists = await this.customerRepo.findOne({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException('Customer not found');
        if (!opts?.tree)
            return exists;
        return this.includeCustomerTree(this.dataSource.manager, id);
    }
    async updateCustomer(id, dto) {
        return this.dataSource.transaction(async (manager) => {
            const exists = await manager.findOne(CustomerEntities.Customer, {
                where: { id },
            });
            if (!exists)
                throw new common_1.NotFoundException('Customer not found');
            let displayName = exists.displayName;
            if (dto.displayName !== undefined) {
                displayName = dto.displayName;
            }
            else if (dto.fullName !== undefined &&
                exists.kind === CustomerEntities.CustomerKind.PERSON) {
                displayName = dto.fullName;
            }
            const customerData = {
                displayName,
                isActive: typeof dto.isActive === 'undefined' ? exists.isActive : dto.isActive,
            };
            await manager.update(CustomerEntities.Customer, { id }, customerData);
            if (exists.kind === CustomerEntities.CustomerKind.PERSON &&
                (dto.fullName !== undefined ||
                    dto.cpf !== undefined ||
                    dto.rg !== undefined ||
                    dto.birthDate !== undefined ||
                    dto.email !== undefined ||
                    dto.phone !== undefined)) {
                const owner = await this.getOwnerByCustomerId(manager, id);
                if (!owner.person)
                    throw new common_1.NotFoundException('Person payload not found for this customer');
                const personData = {};
                if (dto.fullName !== undefined) {
                    personData.fullName = dto.fullName;
                }
                if (dto.cpf !== undefined) {
                    personData.cpf = this.ensureCpf(dto.cpf);
                }
                if (dto.rg !== undefined) {
                    personData.rg = dto.rg ?? null;
                }
                if (dto.birthDate !== undefined) {
                    personData.birthDate = dto.birthDate ? new Date(dto.birthDate) : null;
                }
                if (dto.email !== undefined) {
                    personData.email =
                        dto.email && dto.email.trim() !== '' ? dto.email : null;
                }
                if (dto.phone !== undefined) {
                    personData.phone = dto.phone ?? null;
                }
                try {
                    await manager.update(CustomerEntities.CustomerPerson, { id: owner.person.id }, personData);
                }
                catch (err) {
                    const cpfValue = dto.cpf ? this.ensureCpf(dto.cpf) : undefined;
                    await this.rethrowUniqueConflict(err, 'person.cpf', cpfValue);
                }
            }
            return this.includeCustomerTree(manager, id);
        });
    }
    async activateCustomerCascade(customerId, opts) {
        const manager = opts?.manager ?? this.dataSource.manager;
        const customerRepo = manager.getRepository(CustomerEntities.Customer);
        const companyRepo = manager.getRepository(CustomerEntities.CustomerCompany);
        const personRepo = manager.getRepository(CustomerEntities.CustomerPerson);
        const linkRepo = manager.getRepository(CustomerEntities.CompanyPersonLink);
        const customer = await customerRepo.findOne({
            where: { id: customerId },
            select: { id: true, kind: true },
        });
        if (!customer)
            throw new common_1.NotFoundException('Customer not found');
        const idsToActivate = new Set([customerId]);
        if (customer.kind === CustomerEntities.CustomerKind.COMPANY) {
            const company = await companyRepo.findOne({
                where: { customerId },
                select: { id: true },
            });
            if (company?.id) {
                const now = new Date();
                const links = await linkRepo
                    .createQueryBuilder('l')
                    .select(['l.personId'])
                    .where('l.companyId = :companyId', { companyId: company.id })
                    .andWhere('l.deletedAt IS NULL')
                    .andWhere(new typeorm_2.Brackets((qb) => {
                    qb.where('l.endedOn IS NULL').orWhere('l.endedOn > :now', {
                        now,
                    });
                }))
                    .getMany();
                const personIds = links.map((l) => l.personId).filter(Boolean);
                if (personIds.length > 0) {
                    const persons = await personRepo.find({
                        where: { id: (0, typeorm_2.In)(personIds) },
                        select: { customerId: true },
                    });
                    for (const p of persons) {
                        if (p.customerId)
                            idsToActivate.add(p.customerId);
                    }
                }
            }
        }
        await customerRepo.update({ id: (0, typeorm_2.In)(Array.from(idsToActivate)) }, { isActive: true });
        return { activatedCustomerIds: Array.from(idsToActivate) };
    }
    async updateCompanyForCustomer(customerId, dto) {
        return this.dataSource.transaction(async (manager) => {
            const owner = await this.getOwnerByCustomerId(manager, customerId);
            if (owner.kind !== 'COMPANY')
                throw new common_1.BadRequestException('Customer is not a company');
            const data = {
                legalName: dto.legalName ?? owner.company.legalName,
                tradeName: typeof dto.tradeName === 'undefined'
                    ? owner.company.tradeName
                    : (dto.tradeName ?? null),
                cnpj: dto.cnpj ? this.ensureCnpj(dto.cnpj) : owner.company.cnpj,
                stateRegistration: typeof dto.stateRegistration === 'undefined'
                    ? owner.company.stateRegistration
                    : (dto.stateRegistration ?? null),
                municipalRegistration: typeof dto.municipalRegistration === 'undefined'
                    ? owner.company.municipalRegistration
                    : (dto.municipalRegistration ?? null),
                email: typeof dto.email === 'undefined'
                    ? owner.company.email
                    : (dto.email ?? null),
                phone: typeof dto.phone === 'undefined'
                    ? owner.company.phone
                    : (dto.phone ?? null),
                status: typeof dto.status === 'undefined'
                    ? owner.company.status
                    : (dto.status ?? null),
                openingDate: typeof dto.openingDate === 'undefined'
                    ? owner.company.openingDate
                    : this.parseDateFlexible(dto.openingDate),
                legalNature: typeof dto.legalNature === 'undefined'
                    ? owner.company.legalNature
                    : (dto.legalNature ?? null),
                size: typeof dto.size === 'undefined'
                    ? owner.company.size
                    : (dto.size ?? null),
                mainActivity: typeof dto.mainActivity === 'undefined'
                    ? owner.company.mainActivity
                    : (dto.mainActivity ?? null),
                secondaryActivities: typeof dto.secondaryActivities === 'undefined'
                    ? owner.company.secondaryActivities
                    : (dto.secondaryActivities ?? null),
            };
            try {
                await manager.update(CustomerEntities.CustomerCompany, { id: owner.company.id }, data);
            }
            catch (err) {
                const cnpjValue = dto.cnpj ? this.ensureCnpj(dto.cnpj) : undefined;
                await this.rethrowUniqueConflict(err, 'company.cnpj', cnpjValue);
            }
            return this.includeCustomerTree(manager, customerId);
        });
    }
    async deleteCustomer(id) {
        const exists = await this.customerRepo.findOne({ where: { id } });
        if (!exists)
            throw new common_1.NotFoundException('Customer not found');
        await this.customerRepo.softDelete({ id });
        return { message: 'Customer deleted' };
    }
    async allowedCustomerIdsForUser(requesterId) {
        if (!requesterId)
            return null;
        const links = await this.userCustomerRepo.find({
            where: { userId: requesterId },
            select: { customerId: true },
        });
        const ids = Array.from(new Set(links.map((l) => l.customerId).filter(Boolean)));
        if (ids.length === 0)
            return null;
        return ids;
    }
    asNumber(value) {
        if (typeof value === 'number')
            return Number.isFinite(value) ? value : null;
        if (typeof value === 'string' && value.trim()) {
            const raw = value.trim();
            const normalized = raw.includes(',') && raw.includes('.')
                ? raw.replace(/\./g, '').replace(',', '.')
                : raw.includes(',')
                    ? raw.replace(',', '.')
                    : raw;
            const parsed = Number(normalized);
            return Number.isFinite(parsed) ? parsed : null;
        }
        return null;
    }
    firstNumeric(payload, keys) {
        for (const key of keys) {
            const value = this.asNumber(payload[key]);
            if (value !== null)
                return value;
        }
        return null;
    }
    resolvePayloadNumber(payload, keys) {
        const direct = this.firstNumeric(payload, keys);
        if (direct !== null)
            return direct;
        const customer360 = payload.customer360 && typeof payload.customer360 === 'object'
            ? payload.customer360
            : {};
        return this.firstNumeric(customer360, keys);
    }
    resolvePayloadString(payload, keys) {
        const customer360 = payload.customer360 && typeof payload.customer360 === 'object'
            ? payload.customer360
            : {};
        for (const source of [payload, customer360]) {
            for (const key of keys) {
                const value = source[key];
                if (typeof value === 'string' && value.trim())
                    return value.trim();
            }
        }
        return null;
    }
    resolveNegotiationVolume(payload) {
        const stock = payload.stock && typeof payload.stock === 'object'
            ? payload.stock
            : {};
        return (this.asNumber(stock.quantityLiters20c) ??
            this.firstNumeric(payload, [
                'volumeSold',
                'quantityLiters20c',
                'quantity',
                'liters',
                'volume',
            ]) ??
            0);
    }
    resolveNegotiationRevenue(payload, volume) {
        const revenue = this.firstNumeric(payload, [
            'netRevenue',
            'revenue',
            'totalRevenue',
            'faturamento',
            'valorTotal',
            'totalValue',
            'value',
        ]);
        if (revenue !== null)
            return revenue;
        const unitPrice = this.firstNumeric(payload, [
            'unitNetPrice',
            'unitPrice',
            'salePrice',
            'pricePerLiter',
            'price',
        ]);
        return unitPrice !== null && volume > 0 ? unitPrice * volume : 0;
    }
    async customers360(params) {
        const page = Math.max(1, Number(params.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
        const searchTerm = (params.search ?? '').trim();
        const digitsOnly = this.onlyDigits(searchTerm);
        const qb = this.customerRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.person', 'p')
            .leftJoinAndSelect('c.company', 'cc')
            .where('c.deletedAt IS NULL');
        const allowedIds = await this.allowedCustomerIdsForUser(params.requesterId);
        if (allowedIds && allowedIds.length > 0) {
            qb.andWhere('c.id IN (:...allowedIds)', { allowedIds });
        }
        if (searchTerm) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('c.displayName ILIKE :s', { s: `%${searchTerm}%` })
                    .orWhere('p.fullName ILIKE :s', { s: `%${searchTerm}%` })
                    .orWhere('cc.legalName ILIKE :s', { s: `%${searchTerm}%` })
                    .orWhere('cc.tradeName ILIKE :s', { s: `%${searchTerm}%` });
                if (digitsOnly.length === 11) {
                    w.orWhere('p.cpf = :cpf', { cpf: digitsOnly });
                }
                else if (digitsOnly.length === 14) {
                    w.orWhere('cc.cnpj = :cnpj', { cnpj: digitsOnly });
                }
                else if (digitsOnly.length > 0) {
                    w.orWhere('p.cpf LIKE :cpfPart', {
                        cpfPart: `%${digitsOnly}%`,
                    }).orWhere('cc.cnpj LIKE :cnpjPart', {
                        cnpjPart: `%${digitsOnly}%`,
                    });
                }
            }));
        }
        const customers = await qb.orderBy('c.displayName', 'ASC').getMany();
        const customerIds = customers.map((c) => c.id);
        const negotiations = customerIds.length > 0
            ? await this.dataSource.getRepository(negotiation_entity_1.Negotiation).find({
                where: {
                    customerId: (0, typeorm_2.In)(customerIds),
                    status: 'concluded',
                },
                order: { createdAt: 'ASC' },
            })
            : [];
        const negotiationsByCustomer = new Map();
        for (const negotiation of negotiations) {
            if (!negotiation.customerId)
                continue;
            const list = negotiationsByCustomer.get(negotiation.customerId) ?? [];
            list.push(negotiation);
            negotiationsByCustomer.set(negotiation.customerId, list);
        }
        const rows = customers.map((customer) => {
            const customerNegotiations = negotiationsByCustomer.get(customer.id) ?? [];
            let totalRevenue = 0;
            let totalVolume = 0;
            let creditLimit = null;
            let availableBalance = null;
            let overdueAmount = 0;
            let overdueDays = 0;
            let creditHistorySummary = null;
            let purchaseHistorySummary = null;
            const products = new Set();
            for (const negotiation of customerNegotiations) {
                const payload = negotiation.payload && typeof negotiation.payload === 'object'
                    ? negotiation.payload
                    : {};
                const volume = this.resolveNegotiationVolume(payload);
                const revenue = this.resolveNegotiationRevenue(payload, volume);
                const stock = payload.stock && typeof payload.stock === 'object'
                    ? payload.stock
                    : {};
                totalVolume += volume;
                totalRevenue += revenue;
                if (typeof stock.productId === 'string')
                    products.add(stock.productId);
                creditLimit =
                    this.resolvePayloadNumber(payload, [
                        'creditLimit',
                        'limiteCredito',
                    ]) ?? creditLimit;
                availableBalance =
                    this.resolvePayloadNumber(payload, [
                        'availableBalance',
                        'saldoDisponivel',
                    ]) ?? availableBalance;
                overdueAmount = Math.max(overdueAmount, this.resolvePayloadNumber(payload, [
                    'overdueAmount',
                    'valorEmAtraso',
                ]) ?? 0);
                overdueDays = Math.max(overdueDays, this.resolvePayloadNumber(payload, ['overdueDays', 'diasEmAtraso']) ??
                    0);
                creditHistorySummary =
                    this.resolvePayloadString(payload, ['creditHistorySummary']) ??
                        creditHistorySummary;
                purchaseHistorySummary =
                    this.resolvePayloadString(payload, ['purchaseHistorySummary']) ??
                        purchaseHistorySummary;
            }
            const fallbackCreditLimit = totalRevenue > 0 ? Math.max(50000, Math.ceil(totalRevenue * 0.55)) : 0;
            const resolvedCreditLimit = Number((creditLimit ?? fallbackCreditLimit).toFixed(2));
            const resolvedAvailableBalance = Number((availableBalance ??
                Math.max(0, resolvedCreditLimit - totalRevenue * 0.18 - overdueAmount)).toFixed(2));
            const resolvedOverdueAmount = Number(overdueAmount.toFixed(2));
            const financialStatus = resolvedOverdueAmount > 0 ? 'overdue' : 'current';
            return {
                customerId: customer.id,
                customerName: customer.displayName,
                creditLimit: resolvedCreditLimit,
                availableBalance: resolvedAvailableBalance,
                financialStatus,
                financialStatusLabel: financialStatus === 'overdue' ? 'Em atraso' : 'Em dia',
                overdueDays,
                overdueAmount: resolvedOverdueAmount,
                creditHistorySummary: creditHistorySummary ??
                    (resolvedCreditLimit > 0
                        ? `Limite calculado a partir de ${customerNegotiations.length} negociações concluídas.`
                        : 'Sem histórico de crédito calculável.'),
                purchaseHistorySummary: purchaseHistorySummary ??
                    (customerNegotiations.length > 0
                        ? `${customerNegotiations.length} compras concluídas, ${Number(totalVolume.toFixed(2))} litros e R$ ${Number(totalRevenue.toFixed(2))} em receita.`
                        : 'Sem compras concluídas registradas.'),
            };
        });
        const filteredRows = params.status
            ? rows.filter((row) => row.financialStatus === params.status)
            : rows;
        const total = filteredRows.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const paginated = filteredRows.slice((page - 1) * limit, page * limit);
        return {
            summary: {
                totalCreditLimit: Number(filteredRows
                    .reduce((sum, row) => sum + row.creditLimit, 0)
                    .toFixed(2)),
                totalOverdueAmount: Number(filteredRows
                    .reduce((sum, row) => sum + row.overdueAmount, 0)
                    .toFixed(2)),
                overdueCustomersCount: filteredRows.filter((row) => row.financialStatus === 'overdue').length,
            },
            pagination: {
                page,
                limit,
                total,
                totalPages,
            },
            data: paginated,
        };
    }
    async listAllCustomers(params, requesterId) {
        const { q, search, page = 1, limit = 20, orderBy = 'createdAt', order = 'desc', includeHierarchy = false, kind, } = params;
        const pageNum = typeof page === 'string' ? parseInt(page, 10) : page;
        const limitNum = typeof limit === 'string' ? parseInt(limit, 10) : limit;
        const skip = (pageNum - 1) * limitNum;
        const searchTerm = (q ?? search ?? '').trim();
        const digitsOnly = this.onlyDigits(searchTerm);
        const qb = this.customerRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.person', 'p')
            .leftJoinAndSelect('c.company', 'cc')
            .where('1=1');
        if (kind) {
            qb.andWhere('c.kind = :kind', { kind });
        }
        const allowedIds = await this.allowedCustomerIdsForUser(requesterId);
        if (allowedIds && allowedIds.length > 0) {
            qb.andWhere('c.id IN (:...allowedIds)', { allowedIds });
        }
        if (searchTerm) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('c.displayName ILIKE :s', { s: `%${searchTerm}%` })
                    .orWhere('p.fullName ILIKE :s', { s: `%${searchTerm}%` })
                    .orWhere('cc.legalName ILIKE :s', { s: `%${searchTerm}%` })
                    .orWhere('cc.tradeName ILIKE :s', { s: `%${searchTerm}%` });
                if (digitsOnly.length === 11) {
                    w.orWhere('p.cpf = :cpf', { cpf: digitsOnly });
                }
                else if (digitsOnly.length === 14) {
                    w.orWhere('cc.cnpj = :cnpj', { cnpj: digitsOnly });
                }
                else if (digitsOnly.length > 0) {
                    w.orWhere('p.cpf LIKE :cpfPart', {
                        cpfPart: `%${digitsOnly}%`,
                    }).orWhere('cc.cnpj LIKE :cnpjPart', {
                        cnpjPart: `%${digitsOnly}%`,
                    });
                }
            }));
        }
        const countQb = qb.clone();
        if (!includeHierarchy) {
            qb.leftJoinAndSelect('p.addresses', 'pAddresses').leftJoinAndSelect('cc.addresses', 'ccAddresses');
        }
        if (includeHierarchy) {
            qb
                .leftJoin('customer_branch', 'brp', 'brp.parent_id = c.id')
                .leftJoin('customer_branch', 'brc', 'brc.child_id = c.id')
                .leftJoin('customer', 'parent', 'parent.id = brc.parent_id')
                .addSelect('COUNT(DISTINCT brp.id)', 'children_count')
                .addSelect('COUNT(DISTINCT brc.id)', 'parent_links_count')
                .addSelect('parent.id', 'parent_id')
                .addSelect('parent.display_name', 'parent_display_name')
                .groupBy('c.id, p.id, cc.id, parent.id, parent.display_name');
        }
        qb.orderBy(`c.${orderBy}`, (order || 'desc').toUpperCase())
            .skip(skip)
            .take(limitNum);
        let customers = [];
        let total = 0;
        if (includeHierarchy) {
            const { entities, raw } = await qb.getRawAndEntities();
            total = await countQb.getCount();
            customers = entities.map((e, i) => {
                const r = raw[i] || {};
                if (e.kind === CustomerEntities.CustomerKind.COMPANY) {
                    const childrenCount = Number(r.children_count ?? 0);
                    const parentLinks = Number(r.parent_links_count ?? 0);
                    const isFilial = parentLinks > 0;
                    const isMatriz = !isFilial && childrenCount > 0;
                    const parent = isFilial && r.parent_id
                        ? {
                            id: r.parent_id,
                            displayName: r.parent_display_name,
                        }
                        : null;
                    return Object.assign(e, {
                        isMatriz,
                        isFilial,
                        parent,
                        childrenCount,
                    });
                }
                return Object.assign(e, {
                    isMatriz: false,
                    isFilial: false,
                    parent: null,
                    childrenCount: 0,
                });
            });
        }
        else {
            customers = await qb.getMany();
            total = await countQb.getCount();
        }
        return {
            data: customers,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
                hasNext: pageNum * limitNum < total,
                hasPrev: pageNum > 1,
            },
        };
    }
    async listByKind(kind, q, requesterId) {
        const searchTerm = (q ?? '').trim();
        const digitsOnly = this.onlyDigits(searchTerm);
        const allowedIds = await this.allowedCustomerIdsForUser(requesterId);
        if (kind === 'PERSON')
            return this.searchPeople(searchTerm, digitsOnly, allowedIds);
        return this.searchCompanies(searchTerm, digitsOnly, allowedIds);
    }
    async searchPeople(searchTerm, digitsOnly, allowedIds) {
        const qb = this.customerRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.person', 'p')
            .leftJoinAndSelect('p.addresses', 'pAddresses')
            .where('c.kind = :k', { k: 'PERSON' });
        if (allowedIds && allowedIds.length > 0) {
            qb.andWhere('c.id IN (:...allowedIds)', { allowedIds });
        }
        if (searchTerm) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('c.displayName ILIKE :s', { s: `%${searchTerm}%` }).orWhere('p.fullName ILIKE :s', { s: `%${searchTerm}%` });
                if (digitsOnly.length === 11) {
                    w.orWhere('p.cpf = :cpf', { cpf: digitsOnly });
                }
                else if (digitsOnly.length > 0 && digitsOnly.length < 11) {
                    w.orWhere('p.cpf LIKE :cpfPart', {
                        cpfPart: `%${digitsOnly}%`,
                    });
                }
            }));
        }
        qb.orderBy('c.createdAt', 'DESC').take(100);
        return qb.getMany();
    }
    async searchCompanies(searchTerm, digitsOnly, allowedIds) {
        const qb = this.customerRepo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.company', 'cc')
            .leftJoin('customer_branch', 'brp', 'brp.parent_id = c.id')
            .leftJoin('customer_branch', 'brc', 'brc.child_id = c.id')
            .leftJoin('customer', 'parent', 'parent.id = brc.parent_id')
            .addSelect('COUNT(DISTINCT brp.id)', 'children_count')
            .addSelect('COUNT(DISTINCT brc.id)', 'parent_links_count')
            .addSelect('parent.id', 'parent_id')
            .addSelect('parent.display_name', 'parent_display_name')
            .where('c.kind = :k', { k: 'COMPANY' });
        if (allowedIds && allowedIds.length > 0) {
            qb.andWhere('c.id IN (:...allowedIds)', { allowedIds });
        }
        if (searchTerm) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('c.displayName ILIKE :s', { s: `%${searchTerm}%` })
                    .orWhere('cc.legalName ILIKE :s', { s: `%${searchTerm}%` })
                    .orWhere('cc.tradeName ILIKE :s', { s: `%${searchTerm}%` });
                if (digitsOnly.length === 14) {
                    w.orWhere('cc.cnpj = :cnpj', { cnpj: digitsOnly });
                }
                else if (digitsOnly.length > 0 && digitsOnly.length < 14) {
                    w.orWhere('cc.cnpj LIKE :cnpjPart', {
                        cnpjPart: `%${digitsOnly}%`,
                    });
                }
            }));
        }
        qb.groupBy('c.id, cc.id, parent.id, parent.display_name')
            .orderBy('c.createdAt', 'DESC')
            .take(100);
        const { entities, raw } = await qb.getRawAndEntities();
        return entities.map((e, i) => {
            const r = raw[i] || {};
            const childrenCount = Number(r.children_count ?? 0);
            const parentLinks = Number(r.parent_links_count ?? 0);
            const isFilial = parentLinks > 0;
            const isMatriz = !isFilial && childrenCount > 0;
            const parent = isFilial && r.parent_id
                ? {
                    id: r.parent_id,
                    displayName: r.parent_display_name,
                }
                : null;
            return {
                ...e,
                isMatriz,
                isFilial,
                parent,
                childrenCount,
            };
        });
    }
    async listAddresses(customerId) {
        const owner = await this.getOwnerByCustomerId(this.dataSource.manager, customerId);
        if (owner.kind === 'PERSON') {
            return this.addressRepo.find({
                where: { personId: owner.person.id },
            });
        }
        return this.addressRepo.find({
            where: { companyId: owner.company.id },
        });
    }
    async addAddressForCustomer(customerId, dto) {
        if (!dto || !dto.addressType)
            throw new common_1.BadRequestException('addressType is required');
        return this.dataSource.transaction(async (manager) => {
            const owner = await this.getOwnerByCustomerId(manager, customerId);
            const created = await manager.save(manager.create(CustomerEntities.Address, {
                addressType: dto.addressType,
                label: dto.label ?? null,
                isPrimary: dto.isPrimary ?? false,
                street: dto.street,
                number: dto.number ?? null,
                complement: dto.complement ?? null,
                district: dto.district ?? null,
                city: dto.city,
                state: dto.state,
                postalCode: dto.postalCode,
                country: dto.country ?? 'Brasil',
                reference: dto.reference ?? null,
                personId: owner.kind === 'PERSON' ? owner.person.id : null,
                companyId: owner.kind === 'COMPANY' ? owner.company.id : null,
            }));
            if (created.isPrimary) {
                if (owner.kind === 'PERSON') {
                    await manager
                        .createQueryBuilder()
                        .update(CustomerEntities.Address)
                        .set({ isPrimary: false })
                        .where('person_id = :pid AND id <> :id', {
                        pid: owner.person.id,
                        id: created.id,
                    })
                        .execute();
                }
                else {
                    await manager
                        .createQueryBuilder()
                        .update(CustomerEntities.Address)
                        .set({ isPrimary: false })
                        .where('company_id = :cid AND id <> :id', {
                        cid: owner.company.id,
                        id: created.id,
                    })
                        .execute();
                }
            }
            return created;
        });
    }
    async updateAddressForCustomer(customerId, addressId, dto) {
        return this.dataSource.transaction(async (manager) => {
            const owner = await this.getOwnerByCustomerId(manager, customerId);
            const addr = await manager.findOne(CustomerEntities.Address, {
                where: { id: addressId },
            });
            if (!addr)
                throw new common_1.NotFoundException('Address not found');
            const belongs = (owner.kind === 'PERSON' && addr.personId === owner.person.id) ||
                (owner.kind === 'COMPANY' && addr.companyId === owner.company.id);
            if (!belongs)
                throw new common_1.ForbiddenException('Address does not belong to this customer');
            await manager.update(CustomerEntities.Address, { id: addressId }, {
                addressType: dto.addressType ?? addr.addressType,
                label: typeof dto.label === 'undefined' ? addr.label : (dto.label ?? null),
                isPrimary: typeof dto.isPrimary === 'undefined'
                    ? addr.isPrimary
                    : !!dto.isPrimary,
                street: dto.street ?? addr.street,
                number: typeof dto.number === 'undefined'
                    ? addr.number
                    : (dto.number ?? null),
                complement: typeof dto.complement === 'undefined'
                    ? addr.complement
                    : (dto.complement ?? null),
                district: typeof dto.district === 'undefined'
                    ? addr.district
                    : (dto.district ?? null),
                city: dto.city ?? addr.city,
                state: dto.state ?? addr.state,
                postalCode: dto.postalCode ?? addr.postalCode,
                country: dto.country ?? addr.country,
                reference: typeof dto.reference === 'undefined'
                    ? addr.reference
                    : (dto.reference ?? null),
            });
            const updated = await manager.findOne(CustomerEntities.Address, {
                where: { id: addressId },
            });
            if (dto.isPrimary) {
                if (owner.kind === 'PERSON') {
                    await manager
                        .createQueryBuilder()
                        .update(CustomerEntities.Address)
                        .set({ isPrimary: false })
                        .where('person_id = :pid AND id <> :id', {
                        pid: owner.person.id,
                        id: updated.id,
                    })
                        .execute();
                }
                else {
                    await manager
                        .createQueryBuilder()
                        .update(CustomerEntities.Address)
                        .set({ isPrimary: false })
                        .where('company_id = :cid AND id <> :id', {
                        cid: owner.company.id,
                        id: updated.id,
                    })
                        .execute();
                }
            }
            return updated;
        });
    }
    async deleteAddressForCustomer(customerId, addressId) {
        return this.dataSource.transaction(async (manager) => {
            const owner = await this.getOwnerByCustomerId(manager, customerId);
            const addr = await manager.findOne(CustomerEntities.Address, {
                where: { id: addressId },
            });
            if (!addr)
                throw new common_1.NotFoundException('Address not found');
            const belongs = (owner.kind === 'PERSON' && addr.personId === owner.person.id) ||
                (owner.kind === 'COMPANY' && addr.companyId === owner.company.id);
            if (!belongs)
                throw new common_1.ForbiddenException('Address does not belong to this customer');
            await manager.delete(CustomerEntities.Address, { id: addressId });
            return { message: 'Address deleted' };
        });
    }
    async listCompanyPeople(companyCustomerId) {
        const owner = await this.getOwnerByCustomerId(this.dataSource.manager, companyCustomerId);
        if (owner.kind !== 'COMPANY')
            throw new common_1.BadRequestException('Customer is not a company');
        return this.companyPersonLinkRepo.find({
            where: { companyId: owner.company.id, deletedAt: (0, typeorm_2.IsNull)() },
            relations: ['person', 'person.customer'],
            order: { isPrimary: 'DESC', createdAt: 'DESC' },
        });
    }
    async linkPersonToCompanyByCustomerId(companyCustomerId, dto) {
        return this.dataSource.transaction(async (manager) => {
            const owner = await this.getOwnerByCustomerId(manager, companyCustomerId);
            if (owner.kind !== 'COMPANY')
                throw new common_1.BadRequestException('Customer is not a company');
            let person = null;
            if (dto.personId) {
                person = await manager.findOne(CustomerEntities.CustomerPerson, {
                    where: { id: dto.personId },
                });
                if (!person)
                    throw new common_1.NotFoundException('Person not found');
            }
            else if (dto.cpf) {
                const cpf = this.ensureCpf(dto.cpf);
                person = await manager.findOne(CustomerEntities.CustomerPerson, {
                    where: { cpf },
                });
                if (!person)
                    throw new common_1.NotFoundException('Person (by CPF) not found');
            }
            else if (dto.createPerson) {
                const newCustomer = await manager.save(manager.create(CustomerEntities.Customer, {
                    kind: CustomerEntities.CustomerKind.PERSON,
                    displayName: dto.createPerson.fullName,
                }));
                person = await this.createPersonUnder(manager, newCustomer.id, dto.createPerson);
            }
            else {
                throw new common_1.BadRequestException('Provide personId, cpf or createPerson');
            }
            let link = await manager.findOne(CustomerEntities.CompanyPersonLink, {
                where: { companyId: owner.company.id, personId: person.id },
            });
            if (!link) {
                link = await manager.save(manager.create(CustomerEntities.CompanyPersonLink, {
                    companyId: owner.company.id,
                    personId: person.id,
                    role: dto.role ?? null,
                    isPrimary: dto.isPrimary ?? false,
                    isLegalRepresentative: dto.isLegalRepresentative ?? false,
                }));
            }
            else {
                await manager.update(CustomerEntities.CompanyPersonLink, { id: link.id }, {
                    role: typeof dto.role === 'undefined' ? link.role : (dto.role ?? null),
                    isPrimary: typeof dto.isPrimary === 'undefined'
                        ? link.isPrimary
                        : !!dto.isPrimary,
                    isLegalRepresentative: typeof dto.isLegalRepresentative === 'undefined'
                        ? link.isLegalRepresentative
                        : !!dto.isLegalRepresentative,
                });
                link = await manager.findOne(CustomerEntities.CompanyPersonLink, {
                    where: { id: link.id },
                });
            }
            if (dto.isPrimary) {
                await manager
                    .createQueryBuilder()
                    .update(CustomerEntities.CompanyPersonLink)
                    .set({ isPrimary: false })
                    .where('company_id = :cid AND person_id <> :pid', {
                    cid: owner.company.id,
                    pid: person.id,
                })
                    .execute();
            }
            return link;
        });
    }
    async unlinkPersonFromCompany(companyCustomerId, personId) {
        return this.dataSource.transaction(async (manager) => {
            const owner = await this.getOwnerByCustomerId(manager, companyCustomerId);
            if (owner.kind !== 'COMPANY')
                throw new common_1.BadRequestException('Customer is not a company');
            await manager.delete(CustomerEntities.CompanyPersonLink, {
                companyId: owner.company.id,
                personId,
            });
            return { message: 'Person unlinked from company' };
        });
    }
    async listBranches(customerId) {
        await this.getOwnerByCustomerId(this.dataSource.manager, customerId);
        const branches = await this.customerBranchRepo.find({
            where: { parentId: customerId },
            relations: [
                'child',
                'child.company',
                'child.company.links',
                'child.company.links.person',
                'child.company.links.person.customer',
            ],
            order: { since: 'DESC' },
        });
        for (const b of branches) {
            if (b.child?.company?.links?.length) {
                b.child.company.links = b.child.company.links
                    .filter((l) => !l.deletedAt)
                    .filter((l) => l.isPrimary)
                    .slice(0, 1);
            }
        }
        return branches;
    }
    async createBranchByCustomerId(parentCustomerId, dto) {
        return this.dataSource.transaction(async (manager) => {
            await this.getOwnerByCustomerId(manager, parentCustomerId);
            if (!dto?.existingCustomerId && !dto?.createCustomer) {
                const raw = dto || {};
                const looksLikeCustomer = (raw?.kind === 'PERSON' || raw?.kind === 'COMPANY') &&
                    (raw?.person || raw?.company);
                if (looksLikeCustomer) {
                    const { note, since, until, ...customerPayload } = raw;
                    dto = {
                        createCustomer: customerPayload,
                        note,
                        since,
                        until,
                    };
                }
            }
            let childId = null;
            if (dto.existingCustomerId) {
                const c = await this.customerRepo.findOne({
                    where: { id: dto.existingCustomerId },
                });
                if (!c)
                    throw new common_1.NotFoundException('Branch customer not found');
                childId = c.id;
            }
            else if (dto.createCustomer) {
                const cDto = dto.createCustomer;
                const displayName = (cDto.displayName ?? '').trim() ||
                    (cDto.kind === 'PERSON'
                        ? (cDto.person.fullName ?? '').trim()
                        : (cDto.company.legalName ?? '').trim());
                const created = await manager.save(manager.create(CustomerEntities.Customer, {
                    kind: cDto.kind,
                    displayName,
                }));
                if (cDto.kind === 'PERSON') {
                    await this.createPersonUnder(manager, created.id, cDto.person);
                }
                else {
                    await this.createCompanyUnder(manager, created.id, cDto.company);
                }
                childId = created.id;
            }
            else {
                throw new common_1.BadRequestException('Provide existingCustomerId or createCustomer');
            }
            await this.assertNoCycleCustomer(manager, parentCustomerId, childId);
            const createdLink = await manager.save(manager.create(CustomerEntities.CustomerBranch, {
                parentId: parentCustomerId,
                childId,
                note: dto.note ?? null,
                since: dto.since ? new Date(dto.since) : null,
                until: dto.until ? new Date(dto.until) : null,
            }));
            return createdLink;
        });
    }
    async removeBranch(parentCustomerId, childCustomerId) {
        return this.dataSource.transaction(async (manager) => {
            await this.getOwnerByCustomerId(manager, parentCustomerId);
            const branch = await this.customerBranchRepo.findOne({
                where: { parentId: parentCustomerId, childId: childCustomerId },
            });
            if (!branch) {
                throw new common_1.NotFoundException('Branch relationship not found');
            }
            await manager.delete(CustomerEntities.CustomerBranch, { id: branch.id });
            return { message: 'Branch relationship removed successfully' };
        });
    }
    async createPersonUnder(manager, customerId, p) {
        const cpf = this.ensureCpf(p.cpf);
        let person;
        try {
            person = await manager.save(manager.create(CustomerEntities.CustomerPerson, {
                customerId,
                fullName: p.fullName,
                cpf,
                rg: p.rg ?? null,
                birthDate: p.birthDate ? new Date(p.birthDate) : null,
                email: p.email ?? null,
                phone: p.phone ?? null,
            }));
        }
        catch (err) {
            await this.rethrowUniqueConflict(err, 'person.cpf', cpf);
        }
        if (p.addresses?.length) {
            for (const a of p.addresses) {
                const created = await manager.save(manager.create(CustomerEntities.Address, {
                    addressType: a.addressType,
                    label: a.label ?? null,
                    isPrimary: a.isPrimary ?? false,
                    street: a.street,
                    number: a.number ?? null,
                    complement: a.complement ?? null,
                    district: a.district ?? null,
                    city: a.city,
                    state: a.state,
                    postalCode: a.postalCode,
                    country: a.country ?? 'Brasil',
                    reference: a.reference ?? null,
                    personId: person.id,
                    companyId: null,
                }));
                if (created.isPrimary) {
                    await manager
                        .createQueryBuilder()
                        .update(CustomerEntities.Address)
                        .set({ isPrimary: false })
                        .where('person_id = :pid AND id <> :id', {
                        pid: person.id,
                        id: created.id,
                    })
                        .execute();
                }
            }
        }
        return person;
    }
    async createCompanyUnder(manager, customerId, c) {
        const cnpj = this.ensureCnpj(c.cnpj);
        let company;
        try {
            company = await manager.save(manager.create(CustomerEntities.CustomerCompany, {
                id: customerId,
                customerId,
                legalName: c.legalName,
                tradeName: c.tradeName ?? null,
                cnpj,
                stateRegistration: c.stateRegistration ?? null,
                municipalRegistration: c.municipalRegistration ?? null,
                email: c.email ?? null,
                phone: c.phone ?? null,
                status: c.status ?? null,
                openingDate: this.parseDateFlexible(c.openingDate),
                legalNature: c.legalNature ?? null,
                size: c.size ?? null,
                mainActivity: c.mainActivity ?? null,
                secondaryActivities: c.secondaryActivities ?? [],
            }));
        }
        catch (err) {
            await this.rethrowUniqueConflict(err, 'company.cnpj', cnpj);
        }
        if (c.addresses?.length) {
            for (const a of c.addresses) {
                const created = await manager.save(manager.create(CustomerEntities.Address, {
                    addressType: a.addressType,
                    label: a.label ?? null,
                    isPrimary: a.isPrimary ?? false,
                    street: a.street,
                    number: a.number ?? null,
                    complement: a.complement ?? null,
                    district: a.district ?? null,
                    city: a.city,
                    state: a.state,
                    postalCode: a.postalCode,
                    country: a.country ?? 'Brasil',
                    reference: a.reference ?? null,
                    companyId: company.id,
                    personId: null,
                }));
                if (created.isPrimary) {
                    await manager
                        .createQueryBuilder()
                        .update(CustomerEntities.Address)
                        .set({ isPrimary: false })
                        .where('company_id = :cid AND id <> :id', {
                        cid: company.id,
                        id: created.id,
                    })
                        .execute();
                }
            }
        }
        if (c.people?.length) {
            for (const ref of c.people) {
                await this.applyCompanyPersonRef(manager, company.id, ref);
            }
        }
        return company;
    }
    async applyCompanyPersonRef(manager, companyId, ref) {
        let person = null;
        if (ref.personId) {
            person = await manager.findOne(CustomerEntities.CustomerPerson, {
                where: { id: ref.personId },
            });
            if (!person)
                throw new common_1.NotFoundException('Person not found');
        }
        else if (ref.cpf) {
            const cpf = this.ensureCpf(ref.cpf);
            person = await manager.findOne(CustomerEntities.CustomerPerson, {
                where: { cpf },
            });
            if (!person)
                throw new common_1.NotFoundException('Person (by CPF) not found');
        }
        else if (ref.createPerson) {
            const newCustomer = await manager.save(manager.create(CustomerEntities.Customer, {
                kind: CustomerEntities.CustomerKind.PERSON,
                displayName: ref.createPerson.fullName,
            }));
            person = await this.createPersonUnder(manager, newCustomer.id, ref.createPerson);
        }
        else {
            throw new common_1.BadRequestException('Provide personId, cpf or createPerson in company.people[]');
        }
        let link = await manager.findOne(CustomerEntities.CompanyPersonLink, {
            where: { companyId, personId: person.id },
        });
        if (!link) {
            link = await manager.save(manager.create(CustomerEntities.CompanyPersonLink, {
                companyId,
                personId: person.id,
                role: ref.role ?? null,
                isPrimary: ref.isPrimary ?? false,
                isLegalRepresentative: ref.isLegalRepresentative ?? false,
                startedOn: ref.startedOn ? new Date(ref.startedOn) : null,
                endedOn: ref.endedOn ? new Date(ref.endedOn) : null,
            }));
        }
        else {
            await manager.update(CustomerEntities.CompanyPersonLink, { id: link.id }, {
                role: typeof ref.role === 'undefined' ? link.role : (ref.role ?? null),
                isPrimary: typeof ref.isPrimary === 'undefined'
                    ? link.isPrimary
                    : !!ref.isPrimary,
                isLegalRepresentative: typeof ref.isLegalRepresentative === 'undefined'
                    ? link.isLegalRepresentative
                    : !!ref.isLegalRepresentative,
                startedOn: ref.startedOn ? new Date(ref.startedOn) : link.startedOn,
                endedOn: ref.endedOn ? new Date(ref.endedOn) : link.endedOn,
            });
            link = await manager.findOne(CustomerEntities.CompanyPersonLink, {
                where: { id: link.id },
            });
        }
        if (ref.isPrimary) {
            await manager
                .createQueryBuilder()
                .update(CustomerEntities.CompanyPersonLink)
                .set({ isPrimary: false })
                .where('company_id = :cid AND person_id <> :pid', {
                cid: companyId,
                pid: person.id,
            })
                .execute();
        }
        return link;
    }
    async includeCustomerTree(manager, customerId) {
        const base = await manager.findOne(CustomerEntities.Customer, {
            where: { id: customerId },
        });
        if (!base)
            throw new common_1.NotFoundException('Customer not found');
        if (base.kind === 'PERSON') {
            const person = await manager.findOne(CustomerEntities.CustomerPerson, {
                where: { customerId },
                relations: ['addresses'],
            });
            const branches = await manager.find(CustomerEntities.CustomerBranch, {
                where: { parentId: customerId },
            });
            return { ...base, person, branches };
        }
        const company = await manager.findOne(CustomerEntities.CustomerCompany, {
            where: { customerId },
            relations: [
                'addresses',
                'links',
                'links.person',
                'links.person.addresses',
                'links.person.customer',
            ],
            order: { links: { isPrimary: 'DESC', createdAt: 'DESC' } },
        });
        if (company?.links?.length) {
            company.links = company.links.filter((l) => !l.deletedAt);
        }
        const parentLink = await manager.findOne(CustomerEntities.CustomerBranch, {
            where: { childId: customerId },
            relations: ['parent'],
        });
        const branches = await manager.find(CustomerEntities.CustomerBranch, {
            where: { parentId: customerId },
            relations: [
                'child',
                'child.company',
                'child.company.links',
                'child.company.links.person',
                'child.company.links.person.customer',
            ],
        });
        for (const b of branches) {
            if (b.child?.company?.links?.length) {
                b.child.company.links = b.child.company.links
                    .filter((l) => !l.deletedAt)
                    .filter((l) => l.isPrimary)
                    .slice(0, 1);
            }
        }
        return {
            ...base,
            company: {
                ...company,
                parent: parentLink ? { customer: parentLink.parent } : undefined,
            },
            branches,
        };
    }
    async consultCnpj(cnpj) {
        const cleanCnpj = this.ensureCnpj(cnpj);
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`https://receitaws.com.br/v1/cnpj/${cleanCnpj}`));
            const data = response.data;
            if (data.status === 'ERROR') {
                throw new common_1.NotFoundException('CNPJ não encontrado na Receita Federal');
            }
            return {
                cnpj: cleanCnpj,
                razaoSocial: data.nome,
                nomeFantasia: data.fantasia || null,
                situacao: data.situacao,
                dataSituacao: data.data_situacao,
                motivoSituacao: data.motivo_situacao || null,
                naturezaJuridica: data.natureza_juridica,
                porte: data.porte,
                abertura: data.abertura,
                atividadePrincipal: {
                    codigo: data.atividade_principal?.[0]?.code || null,
                    descricao: data.atividade_principal?.[0]?.text || null,
                },
                atividadesSecundarias: data.atividades_secundarias?.map((atv) => ({
                    codigo: atv.code,
                    descricao: atv.text,
                })) || [],
                endereco: {
                    logradouro: data.logradouro,
                    numero: data.numero,
                    complemento: data.complemento || null,
                    bairro: data.bairro,
                    municipio: data.municipio,
                    uf: data.uf,
                    cep: data.cep,
                    pais: data.pais || 'Brasil',
                },
                contato: {
                    telefone: data.telefone || null,
                    email: data.email || null,
                },
                capitalSocial: data.capital_social || null,
                ultimaAtualizacao: data.ultima_atualizacao,
                extra: data.extra || null,
            };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException) {
                throw error;
            }
            if (error.response?.status === 404) {
                throw new common_1.NotFoundException('CNPJ não encontrado na Receita Federal');
            }
            if (error.response?.status === 429) {
                throw new common_1.BadRequestException('Limite de consultas excedido. Tente novamente em alguns minutos.');
            }
            throw new common_1.BadRequestException('Erro ao consultar CNPJ na Receita Federal. Tente novamente mais tarde.');
        }
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(CustomerEntities.Customer)),
    __param(1, (0, typeorm_1.InjectRepository)(CustomerEntities.CustomerPerson)),
    __param(2, (0, typeorm_1.InjectRepository)(CustomerEntities.CustomerCompany)),
    __param(3, (0, typeorm_1.InjectRepository)(CustomerEntities.Address)),
    __param(4, (0, typeorm_1.InjectRepository)(CustomerEntities.CustomerBranch)),
    __param(5, (0, typeorm_1.InjectRepository)(CustomerEntities.CompanyPersonLink)),
    __param(6, (0, typeorm_1.InjectRepository)(user_customer_entity_1.UserCustomer)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        axios_1.HttpService,
        nestjs_i18n_1.I18nService])
], CustomersService);
//# sourceMappingURL=customers.service.js.map