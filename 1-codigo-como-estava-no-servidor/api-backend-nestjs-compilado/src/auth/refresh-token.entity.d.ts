import { User } from '../administration/users/user.entity';
export declare class RefreshToken {
    id: string;
    userId: string;
    tokenHash: string;
    deviceHash: string;
    revoked: boolean;
    expiresAt: Date;
    createdAt: Date;
    replacedById: string | null;
    user?: User;
}
