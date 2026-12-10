import { User } from '../administration/users/user.entity';
export declare class AccountBlockLog {
    id: string;
    action: 'block' | 'unblock' | 'expire';
    userId: string | null;
    email: string | null;
    emailHash: string | null;
    actorId: string | null;
    reason: string | null;
    until: Date | null;
    createdAt: Date;
    actor?: User | null;
    user?: User | null;
}
