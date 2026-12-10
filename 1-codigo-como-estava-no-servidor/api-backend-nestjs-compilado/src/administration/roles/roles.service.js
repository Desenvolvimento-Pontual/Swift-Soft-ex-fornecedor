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
exports.RolesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const redis_service_1 = require("../../_common/redis/redis.service");
const nestjs_i18n_1 = require("nestjs-i18n");
const role_entity_1 = require("./role.entity");
const user_entity_1 = require("../users/user.entity");
const company_entity_1 = require("../company/company.entity");
const rule_entity_1 = require("../rules/rule.entity");
const user_rule_entity_1 = require("../users/user-rule.entity");
const role_rule_entity_1 = require("./role-rule.entity");
const department_role_entity_1 = require("../departments/department-role.entity");
const department_entity_1 = require("../departments/department.entity");
let RolesService = class RolesService {
    constructor(roleRepo, userRepo, companyRepo, ruleRepo, userRuleRepo, roleRuleRepo, departmentRoleRepo, departmentRepo, redis, i18n) {
        this.roleRepo = roleRepo;
        this.userRepo = userRepo;
        this.companyRepo = companyRepo;
        this.ruleRepo = ruleRepo;
        this.userRuleRepo = userRuleRepo;
        this.roleRuleRepo = roleRuleRepo;
        this.departmentRoleRepo = departmentRoleRepo;
        this.departmentRepo = departmentRepo;
        this.redis = redis;
        this.i18n = i18n;
        this.ADMIN_ROLE_NAME = process.env.ADMIN_ROLE_NAME ?? 'Administrador';
    }
    getLang() {
        return nestjs_i18n_1.I18nContext.current()?.lang;
    }
    async countAdminsInCompany(companyId) {
        const adminRole = await this.roleRepo.findOne({
            where: {
                companyId,
                name: this.ADMIN_ROLE_NAME,
                deletedAt: null,
            },
            select: { id: true },
        });
        if (!adminRole)
            return 0;
        return this.userRepo.count({
            where: {
                companyId,
                roleId: adminRole.id,
                deletedAt: null,
            },
        });
    }
    async requesterCompanyId(requesterId) {
        const me = await this.userRepo.findOne({
            where: { id: requesterId, deletedAt: null },
            select: { companyId: true },
        });
        return me?.companyId ?? null;
    }
    async requireUserInCompanyOrThrow(userId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const target = await this.userRepo.findOne({
            where: { id: userId, deletedAt: null },
            select: { id: true, companyId: true },
        });
        if (!target) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        if (requesterCompanyId &&
            target.companyId !== requesterCompanyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        return target;
    }
    async listUserExtraRules(userId, requesterId) {
        const lang = this.getLang();
        await this.requireUserInCompanyOrThrow(userId, requesterId);
        const rows = await this.userRuleRepo
            .createQueryBuilder('ur')
            .innerJoin(rule_entity_1.Rule, 'r', 'r.id = ur.rule_id')
            .where('ur.user_id = :uid', { uid: userId })
            .andWhere('ur.revoked_at IS NULL')
            .andWhere('(ur.expires_at IS NULL OR ur.expires_at > now())')
            .andWhere('r.deleted_at IS NULL')
            .select('r.id', 'id')
            .addSelect('r.name', 'name')
            .addSelect('r.description', 'description')
            .addSelect('ur.source', 'source')
            .addSelect('ur.expires_at', 'expiresAt')
            .orderBy('r.name', 'ASC')
            .getRawMany();
        const message = await this.i18n.translate('roles.rules_listed', { lang });
        return { message, data: rows };
    }
    async addRuleToUser(userId, ruleId, requesterId, opts) {
        const lang = this.getLang();
        await this.requireUserInCompanyOrThrow(userId, requesterId);
        const rule = await this.ruleRepo.findOne({
            where: { id: ruleId, deletedAt: null },
            select: { id: true },
        });
        if (!rule) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const existing = await this.userRuleRepo.findOne({
            where: { userId, ruleId },
            select: { id: true, expiresAt: true },
        });
        let nextExpiresAt = existing?.expiresAt ?? null;
        if (typeof opts?.expiresAt !== 'undefined') {
            if (opts.expiresAt && existing?.expiresAt) {
                nextExpiresAt =
                    existing.expiresAt.getTime() > opts.expiresAt.getTime()
                        ? existing.expiresAt
                        : opts.expiresAt;
            }
            else {
                nextExpiresAt = opts.expiresAt ?? null;
            }
        }
        await this.userRuleRepo.upsert({
            id: existing?.id ?? crypto.randomUUID(),
            userId,
            ruleId,
            source: opts?.source ?? 'manual',
            expiresAt: nextExpiresAt,
            revokedAt: null,
        }, ['userId', 'ruleId']);
        await this.redis.del(`authz:rules:${userId}`);
        const message = await this.i18n.translate('roles.rule_linked', { lang });
        return { message };
    }
    async removeRuleFromUser(userId, ruleId, requesterId) {
        const lang = this.getLang();
        await this.requireUserInCompanyOrThrow(userId, requesterId);
        await this.userRuleRepo
            .createQueryBuilder()
            .update()
            .set({ revokedAt: () => 'now()' })
            .where('user_id = :uid AND rule_id = :rid AND revoked_at IS NULL', {
            uid: userId,
            rid: ruleId,
        })
            .execute();
        await this.redis.del(`authz:rules:${userId}`);
        const message = await this.i18n.translate('roles.rule_unlinked', { lang });
        return { message };
    }
    async updateRuleForUser(userId, ruleId, requesterId, opts) {
        const lang = this.getLang();
        await this.requireUserInCompanyOrThrow(userId, requesterId);
        const existing = await this.userRuleRepo.findOne({
            where: { userId, ruleId, revokedAt: null },
            select: { id: true },
        });
        if (!existing) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const updateData = {};
        if (opts.source !== undefined)
            updateData.source = opts.source;
        if (opts.expiresAt !== undefined)
            updateData.expiresAt = opts.expiresAt;
        if (Object.keys(updateData).length) {
            await this.userRuleRepo.update({ userId, ruleId }, updateData);
        }
        await this.redis.del(`authz:rules:${userId}`);
        const message = await this.i18n.translate('roles.rule_updated', { lang });
        return { message };
    }
    async create(data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        try {
            const role = this.roleRepo.create({
                id: crypto.randomUUID(),
                name: data.name,
                companyId,
                description: data.description ?? null,
            });
            const row = await this.roleRepo.save(role);
            const message = await this.i18n.translate('roles.created', { lang });
            return { message, data: row };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('roles.name_already_exists', { lang }));
            }
            throw error;
        }
    }
    async list(q, requesterId) {
        const lang = this.getLang();
        const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc', } = q;
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const qb = this.roleRepo
            .createQueryBuilder('role')
            .leftJoinAndSelect('role.company', 'company')
            .where('role.deletedAt IS NULL');
        if (requesterCompanyId) {
            qb.andWhere('role.companyId = :cid', { cid: requesterCompanyId });
        }
        if (search) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('role.name ILIKE :s', { s: `%${search}%` });
            }));
        }
        const orderMap = {
            createdAt: 'role.createdAt',
            name: 'role.name',
        };
        qb.orderBy(orderMap[sortBy] ?? 'role.createdAt', (sortOrder || 'desc').toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        const hasNextPage = page < totalPages;
        const hasPreviousPage = page > 1;
        const pagination = {
            page,
            limit,
            total,
            totalPages,
            hasNextPage,
            hasPreviousPage,
        };
        const message = rows.length > 0
            ? await this.i18n.translate('roles.listed', { lang })
            : await this.i18n.translate('roles.empty', { lang });
        return { message, data: rows, pagination };
    }
    async findOne(id, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const qb = this.roleRepo
            .createQueryBuilder('role')
            .leftJoinAndSelect('role.company', 'company')
            .where('role.id = :id', { id })
            .andWhere('role.deletedAt IS NULL');
        if (requesterCompanyId)
            qb.andWhere('role.companyId = :cid', { cid: requesterCompanyId });
        const row = await qb.getOne();
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const message = await this.i18n.translate('roles.found', { lang });
        return { message, data: row };
    }
    async update(id, data, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const exists = await this.roleRepo.findOne({
            where: {
                id,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
        });
        if (!exists) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        try {
            await this.roleRepo.update({ id }, {
                name: data.name ?? exists.name,
                description: typeof data.description === 'undefined'
                    ? exists.description
                    : (data.description ?? null),
            });
            const row = await this.roleRepo.findOne({ where: { id } });
            const users = await this.userRepo.find({
                where: { roleId: id, deletedAt: null },
                select: { id: true },
            });
            await Promise.all(users.map((u) => this.redis.del(`authz:rules:${u.id}`)));
            const message = await this.i18n.translate('roles.updated', { lang });
            return { message, data: row };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('roles.name_already_exists', { lang }));
            }
            throw error;
        }
    }
    async remove(id, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const role = await this.roleRepo.findOne({
            where: {
                id,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
        });
        if (!role) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        await this.roleRepo.update({ id }, { deletedAt: new Date() });
        const users = await this.userRepo.find({
            where: { roleId: id },
            select: { id: true },
        });
        await Promise.all(users.map((u) => this.redis.del(`authz:rules:${u.id}`)));
        const message = await this.i18n.translate('roles.deleted', { lang });
        return { message };
    }
    async listUsers(roleId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const role = await this.roleRepo.findOne({
            where: {
                id: roleId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
        });
        if (!role) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const users = await this.userRepo
            .createQueryBuilder('u')
            .select(['u.id', 'u.name', 'u.createdAt', 'u.updatedAt'])
            .where('u.deletedAt IS NULL')
            .andWhere('u.roleId = :rid', { rid: roleId })
            .orderBy('u.createdAt', 'DESC')
            .getMany();
        const message = await this.i18n.translate('roles.users_listed', { lang });
        return { message, data: users };
    }
    async setUserRole(userId, roleId, requesterId) {
        const lang = this.getLang();
        const user = await this.userRepo.findOne({
            where: { id: userId, deletedAt: null },
            relations: ['role'],
            select: {
                id: true,
                companyId: true,
                roleId: true,
                role: { id: true, name: true },
            },
        });
        const newRole = await this.roleRepo.findOne({
            where: { id: roleId, deletedAt: null },
            select: { id: true, companyId: true, name: true },
        });
        if (!user || !newRole) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        if (!user.companyId || user.companyId !== newRole.companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.user_not_in_company', { lang }));
        }
        const currentRole = user.role;
        const isCurrentlyAdmin = currentRole?.name === this.ADMIN_ROLE_NAME;
        const willBeAdmin = newRole.name === this.ADMIN_ROLE_NAME;
        const isSelf = userId === requesterId;
        if (isSelf && isCurrentlyAdmin && !willBeAdmin) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.cannot_remove_own_admin_role', {
                lang,
            }));
        }
        if (isCurrentlyAdmin && !willBeAdmin && !isSelf) {
            const adminCount = await this.countAdminsInCompany(user.companyId);
            if (adminCount <= 1) {
                throw new common_1.ConflictException(await this.i18n.translate('roles.last_admin_cannot_change', { lang }));
            }
        }
        await this.userRepo.update({ id: user.id }, { roleId: newRole.id });
        await this.redis.del(`authz:rules:${user.id}`);
        const message = await this.i18n.translate('roles.user_linked', { lang });
        const warning = isCurrentlyAdmin && !willBeAdmin && !isSelf
            ? await this.i18n.translate('roles.admin_removed_warning', { lang })
            : undefined;
        return warning ? { message, warning } : { message };
    }
    async clearUserRole(userId, requesterId) {
        const lang = this.getLang();
        const user = await this.userRepo.findOne({
            where: { id: userId, deletedAt: null },
            relations: ['role'],
            select: {
                id: true,
                companyId: true,
                role: { id: true, name: true },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const currentRole = user.role;
        const isCurrentlyAdmin = currentRole?.name === this.ADMIN_ROLE_NAME;
        const isSelf = userId === requesterId;
        if (isSelf && isCurrentlyAdmin) {
            throw new common_1.ConflictException(await this.i18n.translate('roles.cannot_remove_own_admin_role', {
                lang,
            }));
        }
        if (isCurrentlyAdmin && !isSelf) {
            const adminCount = await this.countAdminsInCompany(user.companyId);
            if (adminCount <= 1) {
                throw new common_1.ConflictException(await this.i18n.translate('roles.last_admin_cannot_change', { lang }));
            }
        }
        await this.userRepo.update({ id: userId }, { roleId: null });
        await this.redis.del(`authz:rules:${userId}`);
        const message = await this.i18n.translate('roles.user_unlinked', { lang });
        const warning = isCurrentlyAdmin
            ? await this.i18n.translate('roles.admin_removed_warning', { lang })
            : undefined;
        return warning ? { message, warning } : { message };
    }
    async getUserRole(userId) {
        const lang = this.getLang();
        const user = await this.userRepo.findOne({
            where: { id: userId, deletedAt: null },
            relations: ['role'],
            select: {
                id: true,
                role: {
                    id: true,
                    name: true,
                    description: true,
                    companyId: true,
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const message = await this.i18n.translate('roles.user_roles_listed', {
            lang,
        });
        return { message, data: user.role };
    }
    async listRoleRules(roleId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const role = await this.roleRepo.findOne({
            where: {
                id: roleId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
        });
        if (!role) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const rules = await this.ruleRepo
            .createQueryBuilder('r')
            .innerJoin(role_rule_entity_1.RoleRule, 'rr', 'rr.rule_id = r.id AND rr.role_id = :rid', {
            rid: roleId,
        })
            .where('r.deletedAt IS NULL')
            .orderBy('r.name', 'ASC')
            .getMany();
        const message = await this.i18n.translate('roles.rules_listed', { lang });
        return { message, data: rules };
    }
    async addRuleToRole(roleId, ruleId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const role = await this.roleRepo.findOne({
            where: {
                id: roleId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
            select: { id: true },
        });
        const rule = await this.ruleRepo.findOne({
            where: { id: ruleId, deletedAt: null },
            select: { id: true },
        });
        if (!role || !rule) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        await this.roleRuleRepo.upsert({ roleId, ruleId }, ['roleId', 'ruleId']);
        const users = await this.userRepo.find({
            where: { roleId },
            select: { id: true },
        });
        await Promise.all(users.map((u) => this.redis.del(`authz:rules:${u.id}`)));
        const message = await this.i18n.translate('roles.rule_linked', { lang });
        return { message };
    }
    async removeRuleFromRole(roleId, ruleId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const role = await this.roleRepo.findOne({
            where: {
                id: roleId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
        });
        if (!role) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        await this.roleRuleRepo.delete({ roleId, ruleId });
        const users = await this.userRepo.find({
            where: { roleId },
            select: { id: true },
        });
        await Promise.all(users.map((u) => this.redis.del(`authz:rules:${u.id}`)));
        const message = await this.i18n.translate('roles.rule_unlinked', { lang });
        return { message };
    }
    async getUserRules(userId) {
        const cacheKey = `authz:rules:${userId}`;
        try {
            const cached = await this.redis.get(cacheKey);
            if (cached)
                return JSON.parse(cached);
        }
        catch { }
        const me = await this.userRepo.findOne({
            where: { id: userId, deletedAt: null },
            select: { roleId: true },
        });
        const acc = new Set();
        if (me?.roleId) {
            const rows = await this.ruleRepo
                .createQueryBuilder('r')
                .innerJoin(role_rule_entity_1.RoleRule, 'rr', 'rr.rule_id = r.id AND rr.role_id = :rid', {
                rid: me.roleId,
            })
                .where('r.deletedAt IS NULL')
                .select(['r.name'])
                .orderBy('r.name', 'ASC')
                .getMany();
            for (const r of rows)
                acc.add(r.name);
        }
        const extra = await this.userRuleRepo
            .createQueryBuilder('ur')
            .innerJoin(rule_entity_1.Rule, 'r', 'r.id = ur.rule_id')
            .where('ur.user_id = :uid', { uid: userId })
            .andWhere('ur.revoked_at IS NULL')
            .andWhere('(ur.expires_at IS NULL OR ur.expires_at > now())')
            .andWhere('r.deleted_at IS NULL')
            .select('r.name', 'name')
            .addSelect('ur.expires_at', 'expiresAt')
            .getRawMany();
        let earliestExpiry = null;
        for (const row of extra) {
            if (row?.name)
                acc.add(String(row.name));
            const exp = row?.expiresAt ? new Date(row.expiresAt) : null;
            if (exp &&
                (!earliestExpiry || exp.getTime() < earliestExpiry.getTime())) {
                earliestExpiry = exp;
            }
        }
        const rules = Array.from(acc).sort((a, b) => a.localeCompare(b));
        let ttlSeconds = 5 * 60;
        if (earliestExpiry) {
            const diffSec = Math.floor((earliestExpiry.getTime() - Date.now()) / 1000);
            if (diffSec > 0)
                ttlSeconds = Math.min(ttlSeconds, Math.max(5, diffSec));
        }
        try {
            await this.redis.set(cacheKey, JSON.stringify(rules), ttlSeconds);
        }
        catch { }
        return rules;
    }
    async listDepartments(roleId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const role = await this.roleRepo.findOne({
            where: {
                id: roleId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
            select: { id: true },
        });
        if (!role) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        const rows = await this.departmentRoleRepo
            .createQueryBuilder('dr')
            .innerJoinAndSelect('dr.department', 'd')
            .where('dr.roleId = :rid', { rid: roleId })
            .andWhere('d.deletedAt IS NULL')
            .orderBy('d.name', 'ASC')
            .getMany();
        const departments = rows
            .map((r) => r.department)
            .filter(Boolean)
            .map((d) => ({
            id: d.id,
            name: d.name,
            description: d.description ?? null,
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
        }));
        const message = await this.i18n.translate('roles.departments_listed', {
            lang,
        });
        return { message, data: departments };
    }
    async addDepartment(roleId, departmentId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const role = await this.roleRepo.findOne({
            where: {
                id: roleId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
            select: { id: true, companyId: true },
        });
        const dept = await this.departmentRepo.findOne({
            where: { id: departmentId, deletedAt: null },
            select: { id: true, companyId: true },
        });
        if (!role || !dept) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        if (role.companyId !== dept.companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('departments.different_company', { lang }));
        }
        await this.departmentRoleRepo.upsert({ departmentId, roleId }, [
            'departmentId',
            'roleId',
        ]);
        const message = await this.i18n.translate('roles.department_linked', {
            lang,
        });
        return { message };
    }
    async removeDepartment(roleId, departmentId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const role = await this.roleRepo.findOne({
            where: {
                id: roleId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
            select: { id: true },
        });
        if (!role) {
            throw new common_1.NotFoundException(await this.i18n.translate('common.not_found', { lang }));
        }
        await this.departmentRoleRepo.delete({ roleId, departmentId });
        const message = await this.i18n.translate('roles.department_unlinked', {
            lang,
        });
        return { message };
    }
};
exports.RolesService = RolesService;
exports.RolesService = RolesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(role_entity_1.Role)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __param(3, (0, typeorm_1.InjectRepository)(rule_entity_1.Rule)),
    __param(4, (0, typeorm_1.InjectRepository)(user_rule_entity_1.UserRule)),
    __param(5, (0, typeorm_1.InjectRepository)(role_rule_entity_1.RoleRule)),
    __param(6, (0, typeorm_1.InjectRepository)(department_role_entity_1.DepartmentRole)),
    __param(7, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        redis_service_1.RedisService,
        nestjs_i18n_1.I18nService])
], RolesService);
//# sourceMappingURL=roles.service.js.map