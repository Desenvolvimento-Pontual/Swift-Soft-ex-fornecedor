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
exports.DepartmentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const node_crypto_1 = require("node:crypto");
const department_entity_1 = require("./department.entity");
const department_role_entity_1 = require("./department-role.entity");
const user_entity_1 = require("../users/user.entity");
const company_entity_1 = require("../company/company.entity");
const role_entity_1 = require("../roles/role.entity");
let DepartmentsService = class DepartmentsService {
    constructor(departmentRepo, departmentRoleRepo, userRepo, companyRepo, roleRepo, i18n) {
        this.departmentRepo = departmentRepo;
        this.departmentRoleRepo = departmentRoleRepo;
        this.userRepo = userRepo;
        this.companyRepo = companyRepo;
        this.roleRepo = roleRepo;
        this.i18n = i18n;
    }
    getLang() {
        return nestjs_i18n_1.I18nContext.current()?.lang;
    }
    async requesterCompanyId(requesterId) {
        const me = await this.userRepo.findOne({
            where: { id: requesterId, deletedAt: null },
            select: { companyId: true },
        });
        return me?.companyId ?? null;
    }
    async create(data, requesterId) {
        const lang = this.getLang();
        const companyId = await this.requesterCompanyId(requesterId);
        if (!companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('departments.user_not_in_company', { lang }));
        }
        try {
            let signatureUserId = null;
            if (typeof data.signatureUserId !== 'undefined') {
                const uid = data.signatureUserId;
                if (uid !== null) {
                    const u = await this.userRepo.findOne({
                        where: { id: uid, deletedAt: null },
                        select: { id: true, companyId: true },
                    });
                    if (!u) {
                        throw new common_1.NotFoundException(await this.i18n.translate('users.not_found', { lang }));
                    }
                    if (u.companyId !== companyId) {
                        throw new common_1.ForbiddenException(await this.i18n.translate('departments.different_company', {
                            lang,
                        }));
                    }
                    signatureUserId = uid;
                }
            }
            const department = this.departmentRepo.create({
                id: global.crypto?.randomUUID?.() ?? (0, node_crypto_1.randomUUID)(),
                name: data.name,
                companyId,
                description: data.description ?? null,
                signatureUserId,
            });
            const row = await this.departmentRepo.save(department);
            const message = await this.i18n.translate('departments.created', {
                lang,
            });
            return { message, data: row };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('departments.name_already_exists', {
                    lang,
                }));
            }
            throw error;
        }
    }
    async list(q, requesterId) {
        const lang = this.getLang();
        const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc', } = q;
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const qb = this.departmentRepo
            .createQueryBuilder('d')
            .leftJoinAndSelect('d.company', 'c')
            .where('d.deletedAt IS NULL');
        if (requesterCompanyId) {
            qb.andWhere('d.companyId = :cid', { cid: requesterCompanyId });
        }
        if (search) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('d.name ILIKE :s', { s: `%${search}%` });
            }));
        }
        const orderMap = {
            createdAt: 'd.createdAt',
            name: 'd.name',
        };
        qb.orderBy(orderMap[sortBy] ?? 'd.createdAt', (sortOrder || 'desc').toUpperCase())
            .skip((page - 1) * limit)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        const pagination = {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        };
        const message = rows.length > 0
            ? await this.i18n.translate('departments.listed', { lang })
            : await this.i18n.translate('departments.empty', { lang });
        return { message, data: rows, pagination };
    }
    async findOne(id, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const qb = this.departmentRepo
            .createQueryBuilder('d')
            .leftJoinAndSelect('d.company', 'c')
            .leftJoinAndSelect('d.signatureUser', 'su')
            .leftJoinAndSelect('su.role', 'r')
            .where('d.id = :id', { id })
            .andWhere('d.deletedAt IS NULL');
        if (requesterCompanyId)
            qb.andWhere('d.companyId = :cid', { cid: requesterCompanyId });
        const row = await qb.getOne();
        if (!row) {
            throw new common_1.NotFoundException(await this.i18n.translate('departments.not_found', { lang }));
        }
        const data = {
            id: row.id,
            companyId: row.companyId,
            name: row.name,
            signatureUserId: row.signatureUserId,
            description: row.description,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            deletedAt: row.deletedAt,
            company: row.company
                ? {
                    id: row.company.id,
                    name: row.company.name,
                    tradeName: row.company.tradeName,
                    cnpj: row.company.cnpj,
                    email: row.company.email,
                    phone: row.company.phone,
                    website: row.company.website,
                    signatureUserId: row.company.signatureUserId,
                    createdAt: row.company.createdAt,
                    updatedAt: row.company.updatedAt,
                    deletedAt: row.company.deletedAt,
                }
                : null,
            signatureUser: row.signatureUser
                ? {
                    id: row.signatureUser.id,
                    name: row.signatureUser.name,
                    email: row.signatureUser.email,
                    avatarFileId: row.signatureUser.avatarFileId,
                    role: row.signatureUser.role
                        ? {
                            id: row.signatureUser.role.id,
                            name: row.signatureUser.role.name,
                            description: row.signatureUser.role.description,
                        }
                        : null,
                }
                : null,
        };
        const message = await this.i18n.translate('departments.found', { lang });
        return { message, data };
    }
    async update(id, data, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const exists = await this.departmentRepo.findOne({
            where: {
                id,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
        });
        if (!exists) {
            throw new common_1.NotFoundException(await this.i18n.translate('departments.not_found', { lang }));
        }
        try {
            let nextSignatureUserId = undefined;
            if (typeof data.signatureUserId !== 'undefined') {
                const uid = data.signatureUserId;
                if (uid === null) {
                    nextSignatureUserId = null;
                }
                else {
                    const u = await this.userRepo.findOne({
                        where: { id: uid, deletedAt: null },
                        select: { id: true, companyId: true },
                    });
                    if (!u) {
                        throw new common_1.NotFoundException(await this.i18n.translate('users.not_found', { lang }));
                    }
                    if (u.companyId !== exists.companyId) {
                        throw new common_1.ForbiddenException(await this.i18n.translate('departments.different_company', {
                            lang,
                        }));
                    }
                    nextSignatureUserId = uid;
                }
            }
            await this.departmentRepo.update({ id }, {
                name: data.name ?? exists.name,
                description: typeof data.description === 'undefined'
                    ? exists.description
                    : (data.description ?? null),
                signatureUserId: typeof nextSignatureUserId === 'undefined'
                    ? exists.signatureUserId
                    : nextSignatureUserId,
            });
            const row = await this.departmentRepo.findOne({ where: { id } });
            const message = await this.i18n.translate('departments.updated', {
                lang,
            });
            return { message, data: row };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('departments.name_already_exists', {
                    lang,
                }));
            }
            throw error;
        }
    }
    async remove(id, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const exists = await this.departmentRepo.findOne({
            where: {
                id,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
        });
        if (!exists) {
            throw new common_1.NotFoundException(await this.i18n.translate('departments.not_found', { lang }));
        }
        await this.departmentRepo.update({ id }, { deletedAt: new Date() });
        const message = await this.i18n.translate('departments.deleted', { lang });
        return { message };
    }
    async addRole(deptId, roleId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const dept = await this.departmentRepo.findOne({
            where: {
                id: deptId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
            select: { id: true, companyId: true },
        });
        const role = await this.roleRepo.findOne({
            where: { id: roleId, deletedAt: null },
            select: { id: true, companyId: true },
        });
        if (!dept || !role) {
            throw new common_1.NotFoundException(await this.i18n.translate('departments.not_found', { lang }));
        }
        if (dept.companyId !== role.companyId) {
            throw new common_1.ConflictException(await this.i18n.translate('departments.different_company', { lang }));
        }
        await this.departmentRoleRepo.upsert({ departmentId: deptId, roleId }, ['departmentId', 'roleId']);
        const message = await this.i18n.translate('departments.role_linked', {
            lang,
        });
        return { message };
    }
    async removeRole(deptId, roleId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const dept = await this.departmentRepo.findOne({
            where: {
                id: deptId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
            select: { id: true },
        });
        if (!dept) {
            throw new common_1.NotFoundException(await this.i18n.translate('departments.not_found', { lang }));
        }
        await this.departmentRoleRepo.delete({
            departmentId: deptId,
            roleId,
        });
        const message = await this.i18n.translate('departments.role_unlinked', {
            lang,
        });
        return { message };
    }
    async listRoles(deptId, requesterId) {
        const lang = this.getLang();
        const requesterCompanyId = await this.requesterCompanyId(requesterId);
        const dept = await this.departmentRepo.findOne({
            where: {
                id: deptId,
                deletedAt: null,
                ...(requesterCompanyId ? { companyId: requesterCompanyId } : {}),
            },
            select: { id: true },
        });
        if (!dept) {
            throw new common_1.NotFoundException(await this.i18n.translate('departments.not_found', { lang }));
        }
        const roles = await this.roleRepo
            .createQueryBuilder('r')
            .innerJoin(department_role_entity_1.DepartmentRole, 'dr', 'dr.role_id = r.id AND dr.department_id = :did', { did: deptId })
            .where('r.deletedAt IS NULL')
            .orderBy('r.name', 'ASC')
            .getMany();
        const message = await this.i18n.translate('departments.roles_listed', {
            lang,
        });
        return { message, data: roles };
    }
};
exports.DepartmentsService = DepartmentsService;
exports.DepartmentsService = DepartmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __param(1, (0, typeorm_1.InjectRepository)(department_role_entity_1.DepartmentRole)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __param(4, (0, typeorm_1.InjectRepository)(role_entity_1.Role)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], DepartmentsService);
//# sourceMappingURL=departments.service.js.map