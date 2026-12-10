import { User } from '../administration/users/user.entity';
export declare class Notification {
    id: string;
    userId: string;
    title: string;
    message: string;
    entity: string | null;
    registerId: string | null;
    read: boolean;
    readAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    user?: User;
}
