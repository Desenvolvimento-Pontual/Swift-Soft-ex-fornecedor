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
exports.RulesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const rule_entity_1 = require("./rule.entity");
const role_rule_entity_1 = require("../roles/role-rule.entity");
let RulesService = class RulesService {
    constructor(ruleRepo, roleRuleRepo, i18n) {
        this.ruleRepo = ruleRepo;
        this.roleRuleRepo = roleRuleRepo;
        this.i18n = i18n;
    }
    getLang() {
        return nestjs_i18n_1.I18nContext.current()?.lang;
    }
    getModuleFromName(name) {
        const p = (name || '').split('.');
        return p.length ? p[0] : 'general';
    }
    async create(data) {
        const lang = this.getLang();
        try {
            const row = await this.ruleRepo.save(this.ruleRepo.create({
                id: crypto.randomUUID(),
                name: data.name,
                description: data.description ?? null,
            }));
            const message = await this.i18n.translate('roles.created', { lang });
            return { message, data: row };
        }
        catch (error) {
            if (error instanceof typeorm_2.QueryFailedError &&
                error.driverError?.code === '23505') {
                throw new common_1.ConflictException(await this.i18n.translate('common.field_already_exists', {
                    lang,
                    args: { field: 'Regra' },
                }));
            }
            throw error;
        }
    }
    async listAll(q) {
        const lang = this.getLang();
        const queryBuilder = this.ruleRepo
            .createQueryBuilder('rule')
            .where('rule.deletedAt IS NULL');
        if (q.search) {
            queryBuilder.andWhere('(LOWER(rule.name) LIKE LOWER(:search) OR LOWER(rule.description) LIKE LOWER(:search))', { search: `%${q.search}%` });
        }
        if (q.module) {
            queryBuilder.andWhere('LOWER(rule.name) LIKE LOWER(:module)', {
                module: `${q.module}.%`,
            });
        }
        const rows = await queryBuilder
            .select(['rule.id', 'rule.name', 'rule.description'])
            .orderBy('rule.name', 'ASC')
            .getMany();
        if (q.flat) {
            const message = rows.length
                ? await this.i18n.translate('roles.rules_listed', { lang })
                : await this.i18n.translate('roles.rules_empty', { lang });
            return { message, data: rows };
        }
        const groupsMap = new Map();
        for (const r of rows) {
            const mod = this.getModuleFromName(r.name);
            const arr = groupsMap.get(mod) ?? [];
            arr.push(r);
            groupsMap.set(mod, arr);
        }
        const data = Array.from(groupsMap.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([module, rules]) => ({ module, rules }));
        const message = data.length
            ? await this.i18n.translate('roles.rules_listed', { lang })
            : await this.i18n.translate('roles.rules_empty', { lang });
        return { message, data };
    }
};
exports.RulesService = RulesService;
exports.RulesService = RulesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(rule_entity_1.Rule)),
    __param(1, (0, typeorm_1.InjectRepository)(role_rule_entity_1.RoleRule)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        nestjs_i18n_1.I18nService])
], RulesService);
//# sourceMappingURL=rules.service.js.map