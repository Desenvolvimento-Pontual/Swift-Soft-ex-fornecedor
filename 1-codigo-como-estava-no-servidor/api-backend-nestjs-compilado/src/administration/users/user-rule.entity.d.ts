import { User } from './user.entity';
import { Rule } from '../rules/rule.entity';
export declare class UserRule {
    id: string;
    userId: string;
    ruleId: string;
    source: 'manual' | 'payment';
    expiresAt: Date | null;
    revokedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    user?: User;
    rule?: Rule;
}
