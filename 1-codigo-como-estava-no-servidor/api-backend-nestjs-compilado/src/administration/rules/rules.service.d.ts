import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { CreateRuleInput, RulesListInput } from './rules.schema';
import { Rule } from './rule.entity';
import { RoleRule } from '../roles/role-rule.entity';
type RuleRow = {
    id: string;
    name: string;
    description: string | null;
};
export declare class RulesService {
    private ruleRepo;
    private roleRuleRepo;
    private i18n;
    constructor(ruleRepo: Repository<Rule>, roleRuleRepo: Repository<RoleRule>, i18n: I18nService);
    private getLang;
    private getModuleFromName;
    create(data: CreateRuleInput): Promise<{
        message: string;
        data: Rule[];
    }>;
    listAll(q: RulesListInput): Promise<{
        message: string;
        data: Rule[];
    } | {
        message: string;
        data: {
            module: string;
            rules: RuleRow[];
        }[];
    }>;
}
export {};
