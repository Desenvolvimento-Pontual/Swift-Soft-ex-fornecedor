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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const redis_service_1 = require("../../_common/redis/redis.service");
const nestjs_i18n_1 = require("nestjs-i18n");
const sensitive_fields_service_1 = require("../../privacy/sensitive-fields.service");
const node_crypto_1 = require("node:crypto");
const user_entity_1 = require("./user.entity");
const customer_entity_1 = require("../customers/entities/customer.entity");
const user_customer_entity_1 = require("./user-customer.entity");
const role_entity_1 = require("../roles/role.entity");
const department_entity_1 = require("../departments/department.entity");
const department_role_entity_1 = require("../departments/department-role.entity");
const refresh_token_entity_1 = require("../../auth/refresh-token.entity");
const account_block_entity_1 = require("../../auth/account-block.entity");
const bcrypt = __importStar(require("bcryptjs"));
function emailHash(email) {
    return (0, node_crypto_1.createHash)('sha256').update(email.toLowerCase().trim()).digest('hex');
}
let UsersService = class UsersService {
    constructor(usersRepo, rolesRepo, deptRepo, deptRoleRepo, rtRepo, abRepo, customerRepo, userCustomerRepo, redis, i18n, sfService) {
        this.usersRepo = usersRepo;
        this.rolesRepo = rolesRepo;
        this.deptRepo = deptRepo;
        this.deptRoleRepo = deptRoleRepo;
        this.rtRepo = rtRepo;
        this.abRepo = abRepo;
        this.customerRepo = customerRepo;
        this.userCustomerRepo = userCustomerRepo;
        this.redis = redis;
        this.i18n = i18n;
        this.sfService = sfService;
        this.ADMIN_ROLE_NAME = process.env.ADMIN_ROLE_NAME ?? 'Administrador';
        this.BASE_SELECT = {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatarFileId: true,
            emailVerifiedAt: true,
            createdAt: true,
            updatedAt: true,
        };
        this.ROLE_SELECT = {
            id: true,
            name: true,
            description: true,
            companyId: true,
        };
    }
    getLang() {
        return nestjs_i18n_1.I18nContext.current()?.lang;
    }
    async countAdminsInCompany(companyId) {
        const adminRole = await this.rolesRepo.findOne({
            where: { companyId, name: this.ADMIN_ROLE_NAME, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true },
        });
        if (!adminRole)
            return 0;
        return this.usersRepo.count({
            where: {
                companyId,
                roleId: adminRole.id,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
        });
    }
    async requesterCompanyId(requesterId) {
        const me = await this.usersRepo.findOne({
            where: { id: requesterId, deletedAt: (0, typeorm_2.IsNull)() },
            select: { companyId: true, id: true },
        });
        return me?.companyId ?? null;
    }
    async buildUserSelectDynamic(requesterId, targetUserId) {
        const companyId = await this.requesterCompanyId(requesterId);
        const allowed = await this.sfService.getAllowedFields('User', requesterId, companyId, 'read', targetUserId);
        const effective = await this.sfService.getEffectiveMap('User', companyId);
        const allCols = {
            id: 'u.id',
            name: 'u.name',
            email: 'u.email',
            phone: 'u.phone',
            cpf: 'u.cpf',
            cnpj: 'u.cnpj',
            birthdate: 'u.birthdate',
            postalCode: 'u.postalCode',
            address: 'u.address',
            addressState: 'u.addressState',
            addressCity: 'u.addressCity',
            addressNeighborhood: 'u.addressNeighborhood',
            service: 'u.service',
            avatarFileId: 'u.avatarFileId',
            emailVerifiedAt: 'u.emailVerifiedAt',
            createdAt: 'u.createdAt',
            updatedAt: 'u.updatedAt',
        };
        const selectSet = new Set(Object.values(allCols));
        for (const [field, cfg] of Object.entries(effective)) {
            if (!cfg.active && allCols[field]) {
                selectSet.add(allCols[field]);
            }
        }
        for (const [field, cfg] of Object.entries(effective)) {
            if (cfg.active &&
                !allowed.has(field) &&
                allCols[field]) {
                selectSet.delete(allCols[field]);
            }
        }
        for (const f of allowed) {
            if (allCols[f]) {
                selectSet.add(allCols[f]);
            }
        }
        return Array.from(selectSet);
    }
    async sanitizeUpdatePayload(payload, requesterId) {
        const companyId = await this.requesterCompanyId(requesterId);
        return this.sfService.sanitizeWritePayload('User', payload, requesterId, companyId);
    }
    async create(data, currentUserId) {
        const lang = this.getLang();
        console.log('🔍 [DEBUG] UsersService.create - Dados recebidos:', {
            data: JSON.stringify(data, null, 2),
        });
        const email = data.email.toLowerCase().trim();
        const existing = await this.usersRepo
            .createQueryBuilder('u')
            .select(['u.id', 'u.deleted_at'])
            .where('LOWER(u.email) = LOWER(:email)', { email })
            .limit(1)
            .getRawOne();
        if (existing) {
            const deletedAt = existing.u_deleted_at;
            if (!deletedAt) {
                throw new common_1.ConflictException(await this.i18n.translate('users.email_already_exists', { lang }));
            }
            else {
                throw new common_1.ConflictException(await this.i18n.translate('users.email_soft_deleted', { lang }));
            }
        }
        const currentUser = await this.usersRepo.findOneOrFail({
            where: { id: currentUserId, deletedAt: (0, typeorm_2.IsNull)() },
            select: { companyId: true, id: true },
        });
        const role = await this.rolesRepo.findOneOrFail({
            where: { id: data.roleId, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true, companyId: true },
        });
        if (currentUser.companyId &&
            currentUser.companyId !== role.companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        const hash = await bcrypt.hash(data.password, 12);
        const toSave = {
            id: crypto.randomUUID(),
            name: data.name,
            email,
            phone: data.phone ?? null,
            cpf: data.cpf ?? null,
            birthdate: data.birthdate ?? null,
            password: hash,
            companyId: currentUser.companyId || role.companyId,
            roleId: role.id,
        };
        await this.usersRepo.insert(toSave);
        const cols = await this.buildUserSelectDynamic(currentUserId);
        const user = await this.usersRepo
            .createQueryBuilder('u')
            .leftJoin('u.role', 'r')
            .addSelect(cols)
            .addSelect(['r.id', 'r.name', 'r.description', 'r.companyId'])
            .where('u.id = :id', { id: toSave.id })
            .getRawAndEntities()
            .then(({ entities }) => entities[0]);
        const message = await this.i18n.translate('users.created', { lang });
        return { message, data: user };
    }
    async findAll(query) {
        const lang = this.getLang();
        const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const skip = (page - 1) * limit;
        const qb = this.usersRepo
            .createQueryBuilder('u')
            .leftJoinAndSelect('u.role', 'r')
            .where('u.deleted_at IS NULL');
        if (search) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('u.name ILIKE :s', { s: `%${search}%` }).orWhere('u.email ILIKE :s', { s: `%${search}%` });
            }));
        }
        qb.orderBy(`u.${sortBy}`, sortOrder.toUpperCase())
            .skip(skip)
            .take(limit);
        const [usersRaw, total] = await qb.getManyAndCount();
        const roleIds = Array.from(new Set(usersRaw.map((u) => u.role?.id).filter(Boolean)));
        let deptByRole = new Map();
        if (roleIds.length) {
            const drs = await this.deptRoleRepo.find({
                where: { roleId: (0, typeorm_2.In)(roleIds) },
                relations: ['department'],
            });
            deptByRole = drs.reduce((map, dr) => {
                const arr = map.get(dr.roleId) ?? [];
                if (dr.department) {
                    arr.push({
                        id: dr.department.id,
                        name: dr.department.name,
                        description: dr.department.description ?? null,
                    });
                }
                map.set(dr.roleId, arr);
                return map;
            }, new Map());
        }
        const users = usersRaw.map((u) => ({
            ...u,
            role: u.role ?? null,
            departments: u.role?.id ? (deptByRole.get(u.role.id) ?? []) : [],
        }));
        const totalPages = Math.ceil(total / limit);
        const pagination = {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        };
        const message = users.length > 0
            ? await this.i18n.translate('users.listed', { lang })
            : await this.i18n.translate('users.empty', { lang });
        return { message, data: users, pagination };
    }
    async findOne(id) {
        const lang = this.getLang();
        const user = await this.usersRepo.findOneOrFail({
            where: { id, deletedAt: (0, typeorm_2.IsNull)() },
            relations: ['role'],
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                avatarFileId: true,
                emailVerifiedAt: true,
                createdAt: true,
                updatedAt: true,
                role: {
                    id: true,
                    name: true,
                    description: true,
                    companyId: true,
                },
            },
        });
        let departments = [];
        if (user.role?.id) {
            const drs = await this.deptRoleRepo.find({
                where: { roleId: user.role.id },
                relations: ['department'],
            });
            departments = drs
                .map((dr) => dr.department)
                .filter(Boolean)
                .map((d) => ({
                id: d.id,
                name: d.name,
                description: d.description ?? null,
            }));
        }
        const message = await this.i18n.translate('users.found', { lang });
        return {
            message,
            data: {
                ...user,
                role: user.role ?? null,
                departments,
            },
        };
    }
    async update(id, data) {
        const sanitized = await this.sanitizeUpdatePayload(data, id);
        return this.updateDynamic(id, sanitized, { requesterId: id });
    }
    async remove(id, requesterId) {
        const lang = this.getLang();
        const user = await this.usersRepo.findOne({
            where: { id },
            relations: ['role'],
            select: {
                id: true,
                companyId: true,
                deletedAt: true,
                role: { id: true, name: true },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.translate('users.not_found', { lang, args: { id } }));
        }
        if (user.deletedAt) {
            throw new common_1.ConflictException(await this.i18n.translate('users.already_deleted', { lang }));
        }
        const role = user.role;
        const isAdmin = role?.name === this.ADMIN_ROLE_NAME;
        const isSelf = id === requesterId;
        if (isSelf && isAdmin) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.cannot_remove_own_admin_role', {
                lang,
            }));
        }
        if (isAdmin && !isSelf) {
            const adminCount = await this.countAdminsInCompany(user.companyId);
            if (adminCount <= 1) {
                throw new common_1.ConflictException(await this.i18n.translate('users.last_admin_cannot_remove', { lang }));
            }
        }
        await this.usersRepo.update({ id }, { deletedAt: new Date() });
        await this.rtRepo
            .createQueryBuilder()
            .update()
            .set({ revoked: true })
            .where({ userId: id, revoked: false })
            .execute();
        await this.redis.del(`authz:rules:${id}`);
        const message = await this.i18n.translate('users.deleted', { lang });
        const warning = isAdmin && !isSelf
            ? await this.i18n.translate('users.admin_removed_warning', { lang })
            : undefined;
        return warning ? { message, warning } : { message };
    }
    async findByEmail(email) {
        const normalizedEmail = email.toLowerCase().trim();
        return this.usersRepo.findOne({
            where: { email: normalizedEmail, deletedAt: (0, typeorm_2.IsNull)() },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                avatarFileId: true,
                emailVerifiedAt: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }
    async findUserForAuth(email) {
        const normalizedEmail = email.toLowerCase().trim();
        return this.usersRepo.findOne({
            where: { email: normalizedEmail, deletedAt: (0, typeorm_2.IsNull)() },
        });
    }
    async findAllDynamic(query, ctx) {
        const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const requesterCompanyId = await this.requesterCompanyId(ctx.requesterId);
        const selectFields = await this.buildUserSelectDynamic(ctx.requesterId);
        const qb = this.usersRepo
            .createQueryBuilder('u')
            .leftJoinAndSelect('u.role', 'r')
            .where('u.deleted_at IS NULL');
        if (selectFields.length > 0) {
            qb.select(selectFields)
                .addSelect(['r.id', 'r.name', 'r.description']);
        }
        if (requesterCompanyId)
            qb.andWhere('u.company_id = :cid', { cid: requesterCompanyId });
        if (search) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('u.name ILIKE :s', { s: `%${search}%` }).orWhere('u.email ILIKE :s', { s: `%${search}%` });
            }));
        }
        qb.orderBy(`u.${sortBy}`, sortOrder.toUpperCase() ?? 'DESC')
            .skip((page - 1) * limit)
            .take(limit);
        const [usersRaw, total] = await qb.getManyAndCount();
        const roleIds = Array.from(new Set(usersRaw.map((u) => u.role?.id).filter(Boolean)));
        let deptByRole = new Map();
        if (roleIds.length) {
            const drs = await this.deptRoleRepo.find({
                where: { roleId: (0, typeorm_2.In)(roleIds) },
                relations: ['department'],
            });
            deptByRole = drs.reduce((m, dr) => {
                const arr = m.get(dr.roleId) ?? [];
                if (dr.department) {
                    arr.push({
                        id: dr.department.id,
                        name: dr.department.name,
                        description: dr.department.description ?? null,
                    });
                }
                m.set(dr.roleId, arr);
                return m;
            }, new Map());
        }
        const userIds = usersRaw.map((u) => u.id);
        const emailHashes = usersRaw
            .map((u) => (u.email ? emailHash(u.email) : null))
            .filter(Boolean);
        const blockRows = await this.abRepo.find({
            where: [
                { status: 'active', userId: (0, typeorm_2.In)(userIds) },
                ...(emailHashes.length
                    ? [{ status: 'active', emailHash: (0, typeorm_2.In)(emailHashes) }]
                    : []),
            ],
            relations: ['blockedBy'],
            order: { blockedAt: 'DESC' },
        });
        const blockByUserId = new Map();
        const blockByHash = new Map();
        for (const b of blockRows) {
            if (b.userId && !blockByUserId.has(b.userId))
                blockByUserId.set(b.userId, b);
            if (b.emailHash && !blockByHash.has(b.emailHash))
                blockByHash.set(b.emailHash, b);
        }
        const data = usersRaw.map((u) => {
            const h = u.email ? emailHash(u.email) : null;
            const b = blockByUserId.get(u.id) || (h ? blockByHash.get(h) : null);
            return {
                ...u,
                role: u.role ?? null,
                departments: u.role?.id ? (deptByRole.get(u.role.id) ?? []) : [],
                isBlocked: !!b,
                blockInfo: b
                    ? {
                        blockedAt: b.blockedAt,
                        until: b.until,
                        reason: b.reason,
                        blockedBy: b.blockedBy,
                    }
                    : null,
            };
        });
        return {
            message: await this.i18n.translate('users.listed', {
                lang: nestjs_i18n_1.I18nContext.current()?.lang,
            }),
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page * limit < total,
                hasPreviousPage: page > 1,
            },
        };
    }
    async findOneDynamic(id, requesterId) {
        const selectFields = requesterId
            ? await this.buildUserSelectDynamic(requesterId, id)
            : undefined;
        const selectObj = selectFields
            ? {
                id: true,
                name: true,
                email: selectFields.includes('u.email'),
                phone: selectFields.includes('u.phone'),
                cpf: selectFields.includes('u.cpf'),
                cnpj: true,
                birthdate: selectFields.includes('u.birthdate'),
                postalCode: true,
                address: true,
                addressState: true,
                addressCity: true,
                addressNeighborhood: true,
                service: true,
                avatarFileId: true,
                emailVerifiedAt: true,
                createdAt: true,
                updatedAt: true,
                companyId: true,
                roleId: true,
                tokenVersion: true,
            }
            : undefined;
        const user = await this.usersRepo.findOneOrFail({
            where: { id, deletedAt: (0, typeorm_2.IsNull)() },
            relations: ['role'],
            select: selectObj,
        });
        let departments = [];
        if (user.role?.id) {
            const drs = await this.deptRoleRepo.find({
                where: { roleId: user.role.id },
                relations: ['department'],
            });
            departments = drs
                .map((dr) => dr.department)
                .filter(Boolean)
                .map((d) => ({
                id: d.id,
                name: d.name,
                description: d.description ?? null,
            }));
        }
        let hash = null;
        if (user.email) {
            hash = emailHash(user.email);
        }
        else {
            const raw = await this.usersRepo.findOne({
                where: { id, deletedAt: (0, typeorm_2.IsNull)() },
                select: { email: true },
            });
            if (raw?.email)
                hash = emailHash(raw.email);
        }
        const activeBlock = await this.abRepo.findOne({
            where: [
                { status: 'active', userId: id },
                ...(hash ? [{ status: 'active', emailHash: hash }] : []),
            ],
            relations: ['blockedBy'],
            order: { blockedAt: 'DESC' },
        });
        return {
            message: await this.i18n.translate('users.found', {
                lang: nestjs_i18n_1.I18nContext.current()?.lang,
            }),
            data: {
                ...user,
                role: user.role ?? null,
                departments,
                isBlocked: !!activeBlock,
                blockInfo: activeBlock
                    ? {
                        blockedAt: activeBlock.blockedAt,
                        until: activeBlock.until,
                        reason: activeBlock.reason,
                        blockedBy: activeBlock.blockedBy,
                    }
                    : null,
            },
        };
    }
    async updateDynamic(id, data, ctx) {
        console.log('🔍 [DEBUG] UsersService.updateDynamic - Dados recebidos:', {
            id,
            data: JSON.stringify(data, null, 2),
        });
        const current = await this.usersRepo.findOneOrFail({
            where: { id, deletedAt: (0, typeorm_2.IsNull)() },
            select: { email: true, companyId: true, roleId: true, id: true },
        });
        const updateData = {};
        if (data.name !== undefined)
            updateData.name = data.name;
        if (data.phone !== undefined)
            updateData.phone = data.phone;
        if (data.cpf !== undefined)
            updateData.cpf = data.cpf;
        if (data.cnpj !== undefined)
            updateData.cnpj = data.cnpj ?? null;
        if (data.birthdate !== undefined)
            updateData.birthdate = data.birthdate ?? null;
        if (data.postalCode !== undefined)
            updateData.postalCode = data.postalCode ?? null;
        if (data.address !== undefined)
            updateData.address = data.address ?? null;
        if (data.addressState !== undefined)
            updateData.addressState = data.addressState ?? null;
        if (data.addressCity !== undefined)
            updateData.addressCity = data.addressCity ?? null;
        if (data.addressNeighborhood !== undefined)
            updateData.addressNeighborhood =
                data.addressNeighborhood ?? null;
        if (data.service !== undefined)
            updateData.service = data.service ?? null;
        console.log('🔍 [DEBUG] UsersService.updateDynamic - Dados para atualização no banco:', {
            updateData: JSON.stringify(updateData, null, 2),
        });
        let shouldRevokeTokens = false;
        let roleChanged = false;
        let adminRemovedWarning = false;
        let roleChangeSkippedOwnAdmin = false;
        if (data.password) {
            const hash = await bcrypt.hash(data.password, 12);
            updateData.password = hash;
            shouldRevokeTokens = true;
        }
        if (typeof data.email !== 'undefined') {
            const normalized = data.email.toLowerCase().trim();
            if (normalized !== (current?.email ?? '').toLowerCase()) {
                updateData.email = normalized;
                updateData.emailVerifiedAt = null;
                shouldRevokeTokens = true;
            }
        }
        if (data.roleId !== undefined) {
            const newRoleId = data.roleId;
            const currentRoleId = current.roleId;
            const companyId = current.companyId;
            const isSelf = id === ctx.requesterId;
            let currentRoleName = null;
            if (currentRoleId) {
                const cr = await this.rolesRepo.findOne({
                    where: { id: currentRoleId },
                    select: { name: true },
                });
                currentRoleName = cr?.name ?? null;
            }
            const isCurrentlyAdmin = currentRoleName === this.ADMIN_ROLE_NAME;
            if (newRoleId === null) {
                if (isSelf && isCurrentlyAdmin) {
                    roleChangeSkippedOwnAdmin = true;
                }
                else if (isCurrentlyAdmin && !isSelf) {
                    const adminCount = await this.countAdminsInCompany(companyId);
                    if (adminCount <= 1) {
                        throw new common_1.ConflictException(await this.i18n.translate('roles.last_admin_cannot_change', {
                            lang: this.getLang(),
                        }));
                    }
                }
                if (!roleChangeSkippedOwnAdmin) {
                    updateData.roleId = null;
                    roleChanged = currentRoleId !== null;
                    adminRemovedWarning = isCurrentlyAdmin && !isSelf;
                }
            }
            else {
                const role = await this.rolesRepo.findOneOrFail({
                    where: { id: newRoleId, deletedAt: (0, typeorm_2.IsNull)() },
                    select: { id: true, companyId: true, name: true },
                });
                if (companyId && companyId !== role.companyId) {
                    throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', {
                        lang: this.getLang(),
                    }));
                }
                const willBeAdmin = role.name === this.ADMIN_ROLE_NAME;
                if (isSelf && isCurrentlyAdmin && !willBeAdmin) {
                    roleChangeSkippedOwnAdmin = true;
                }
                else if (isCurrentlyAdmin && !willBeAdmin && !isSelf) {
                    const adminCount = await this.countAdminsInCompany(companyId);
                    if (adminCount <= 1) {
                        throw new common_1.ConflictException(await this.i18n.translate('roles.last_admin_cannot_change', {
                            lang: this.getLang(),
                        }));
                    }
                }
                if (!roleChangeSkippedOwnAdmin) {
                    updateData.roleId = role.id;
                    if (!companyId)
                        updateData.companyId = role.companyId;
                    roleChanged = currentRoleId !== role.id;
                    adminRemovedWarning = isCurrentlyAdmin && !willBeAdmin && !isSelf;
                }
            }
        }
        await this.usersRepo.update({ id }, updateData);
        const user = await this.usersRepo.findOne({
            where: { id, deletedAt: (0, typeorm_2.IsNull)() },
            relations: ['role'],
        });
        await this.buildUserSelectDynamic(ctx.requesterId, id);
        if (shouldRevokeTokens) {
            await this.rtRepo
                .createQueryBuilder()
                .update()
                .set({ revoked: true })
                .where({ userId: id, revoked: false })
                .execute();
            await this.usersRepo
                .createQueryBuilder()
                .update()
                .set({ tokenVersion: () => `"token_version" + 1` })
                .where({ id })
                .execute();
        }
        if (roleChanged) {
            await this.redis.del(`authz:rules:${id}`);
        }
        let message = await this.i18n.translate('users.updated', {
            lang: nestjs_i18n_1.I18nContext.current()?.lang,
        });
        const warning = adminRemovedWarning
            ? await this.i18n.translate('roles.admin_removed_warning', {
                lang: nestjs_i18n_1.I18nContext.current()?.lang,
            })
            : roleChangeSkippedOwnAdmin
                ? await this.i18n.translate('roles.cannot_remove_own_admin_role', {
                    lang: nestjs_i18n_1.I18nContext.current()?.lang,
                })
                : undefined;
        if (roleChangeSkippedOwnAdmin && warning) {
            message = warning;
        }
        return {
            message,
            ...(warning && { warning }),
            data: user,
        };
    }
    async updateAvatarId(id, fileId) {
        await this.usersRepo.update({ id }, { avatarFileId: fileId });
    }
    async getAvatarMeta(id) {
        return this.usersRepo.findOne({
            where: { id, deletedAt: (0, typeorm_2.IsNull)() },
            select: { avatarFileId: true, id: true },
        });
    }
    async getBasicForBlock(id) {
        return this.usersRepo.findOne({
            where: { id, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true, email: true },
        });
    }
    async listUserCustomers(userId) {
        const lang = this.getLang();
        const user = await this.usersRepo.findOne({
            where: { id: userId, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true, companyId: true },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.translate('users.not_found', {
                lang,
                args: { id: userId },
            }));
        }
        const links = await this.userCustomerRepo.find({
            where: { userId },
            relations: ['customer', 'customer.person', 'customer.company'],
            order: { createdAt: 'DESC' },
        });
        const customers = links
            .map((l) => l.customer)
            .filter((c) => !!c && !c.deletedAt);
        return { data: customers };
    }
    async addUserCustomer(userId, customerId) {
        const lang = this.getLang();
        const user = await this.usersRepo.findOne({
            where: { id: userId, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.translate('users.not_found', {
                lang,
                args: { id: userId },
            }));
        }
        const customer = await this.customerRepo.findOne({
            where: { id: customerId, deletedAt: (0, typeorm_2.IsNull)() },
        });
        if (!customer) {
            throw new common_1.NotFoundException('Customer not found');
        }
        try {
            await this.userCustomerRepo.insert({ userId, customerId });
        }
        catch (err) {
            if (err instanceof Error && err.message.includes('duplicate')) {
                throw new common_1.ConflictException('Cliente já vinculado a este usuário.');
            }
            throw err;
        }
        return {
            message: 'Cliente vinculado ao usuário.',
        };
    }
    async removeUserCustomer(userId, customerId) {
        const lang = this.getLang();
        const user = await this.usersRepo.findOne({
            where: { id: userId, deletedAt: (0, typeorm_2.IsNull)() },
            select: { id: true },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.translate('users.not_found', {
                lang,
                args: { id: userId },
            }));
        }
        const result = await this.userCustomerRepo.delete({
            userId,
            customerId,
        });
        if (!result.affected) {
            throw new common_1.NotFoundException('Vínculo usuário-cliente não encontrado.');
        }
        return {
            message: 'Cliente desvinculado do usuário.',
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(role_entity_1.Role)),
    __param(2, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __param(3, (0, typeorm_1.InjectRepository)(department_role_entity_1.DepartmentRole)),
    __param(4, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __param(5, (0, typeorm_1.InjectRepository)(account_block_entity_1.AccountBlock)),
    __param(6, (0, typeorm_1.InjectRepository)(customer_entity_1.Customer)),
    __param(7, (0, typeorm_1.InjectRepository)(user_customer_entity_1.UserCustomer)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        redis_service_1.RedisService,
        nestjs_i18n_1.I18nService,
        sensitive_fields_service_1.SensitiveFieldsService])
], UsersService);
//# sourceMappingURL=users.service.js.map