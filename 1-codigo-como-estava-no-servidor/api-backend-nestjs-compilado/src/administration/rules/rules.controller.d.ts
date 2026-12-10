import { RulesService } from './rules.service';
import { CreateRuleDto, RulesListDto } from './rules.schema';
export declare class RulesController {
    private readonly rulesService;
    constructor(rulesService: RulesService);
    create(body: CreateRuleDto): Promise<{
        message: string;
        data: import("./rule.entity").Rule[];
    }>;
    list(q: RulesListDto): Promise<{
        message: string;
        data: import("./rule.entity").Rule[];
    } | {
        message: string;
        data: {
            module: string;
            rules: {
                id: string;
                name: string;
                description: string | null;
            }[];
        }[];
    }>;
}
