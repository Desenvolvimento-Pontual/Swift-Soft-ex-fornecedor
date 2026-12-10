import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { CreateNotificationInput, NotificationPaginationInput } from './notifications.schema';
import { Notification } from './notification.entity';
import { RealtimeService } from '../_common/realtime/realtime.service';
export declare class NotificationsService {
    private notificationsRepo;
    private i18n;
    private realtime;
    constructor(notificationsRepo: Repository<Notification>, i18n: I18nService, realtime: RealtimeService);
    private getLang;
    create(data: CreateNotificationInput): Promise<{
        message: string;
        data: Notification;
    }>;
    createMany(userIds: string[], title: string, message: string, entity?: string | null, registerId?: string | null): Promise<{
        message: string;
        data: {
            count: number;
        };
    }>;
    findAll(userId: string, query: NotificationPaginationInput): Promise<{
        message: string;
        data: Notification[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findOne(id: string, userId: string): Promise<{
        message: string;
        data: Notification;
    }>;
    markAsRead(id: string, userId: string, read?: boolean): Promise<{
        message: string;
        data: Notification;
    }>;
    markAllAsRead(userId: string): Promise<{
        message: string;
        data: {
            affected: number;
        };
    }>;
    remove(id: string, userId: string): Promise<{
        message: string;
    }>;
    countUnread(userId: string, entity?: string): Promise<number>;
    findByEntityAndRegister(entity: string, registerId: string, userId?: string): Promise<Notification[]>;
}
