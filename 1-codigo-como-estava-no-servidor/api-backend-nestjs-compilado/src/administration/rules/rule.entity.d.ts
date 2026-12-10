import { RoleRule } from '../roles/role-rule.entity';
import { UserRule } from '../users/user-rule.entity';
export declare class Rule {
    id: string;
    name: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    roles?: RoleRule[];
    userRules?: UserRule[];
}
