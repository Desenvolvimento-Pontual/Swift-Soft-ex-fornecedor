import { User } from '../administration/users/user.entity';
export declare class TrustedDevice {
    id: string;
    userId: string;
    deviceHash: string;
    ipSubnet: string;
    userAgent: string;
    deviceName: string | null;
    lastSeen: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    user?: User;
}
