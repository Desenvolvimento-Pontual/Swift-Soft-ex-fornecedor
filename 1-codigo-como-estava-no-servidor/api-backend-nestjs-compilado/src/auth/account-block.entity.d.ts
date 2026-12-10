import { User } from '../administration/users/user.entity';
export declare class AccountBlock {
    id: string;
    userId: string | null;
    email: string | null;
    emailHash: string | null;
    reason: string | null;
    blockedById: string | null;
    blockedAt: Date;
    until: Date | null;
    status: string;
    unblockedAt: Date | null;
    unblockedById: string | null;
    blockedBy?: User | null;
    user?: User | null;
}
