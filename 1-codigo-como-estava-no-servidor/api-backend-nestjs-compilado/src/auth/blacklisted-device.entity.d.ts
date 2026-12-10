import { User } from '../administration/users/user.entity';
export declare class BlacklistedDevice {
    id: string;
    userId: string;
    deviceHash: string;
    ipSubnet: string;
    userAgent: string;
    reason: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    user?: User;
}
