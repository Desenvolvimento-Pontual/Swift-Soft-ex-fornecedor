import { NotificationsService } from './notifications.service';
declare class CreateNotificationDto {
    static schema: import("zod").ZodObject<{
        userId: import("zod").ZodString;
        title: import("zod").ZodString;
        message: import("zod").ZodString;
        entity: import("zod").ZodNullable<import("zod").ZodOptional<import("zod").ZodString>>;
        registerId: import("zod").ZodNullable<import("zod").ZodOptional<import("zod").ZodString>>;
    }, "strip", import("zod").ZodTypeAny, {
        entity?: string;
        userId?: string;
        message?: string;
        title?: string;
        registerId?: string;
    }, {
        entity?: string;
        userId?: string;
        message?: string;
        title?: string;
        registerId?: string;
    }>;
}
declare class NotificationPaginationDto {
    static schema: import("zod").ZodObject<{
        page: import("zod").ZodEffects<import("zod").ZodDefault<import("zod").ZodNumber>, number, unknown>;
        limit: import("zod").ZodEffects<import("zod").ZodDefault<import("zod").ZodNumber>, number, unknown>;
        search: import("zod").ZodOptional<import("zod").ZodString>;
        read: import("zod").ZodOptional<import("zod").ZodEffects<import("zod").ZodOptional<import("zod").ZodBoolean>, boolean, unknown>>;
        entity: import("zod").ZodOptional<import("zod").ZodString>;
        sortBy: import("zod").ZodDefault<import("zod").ZodEnum<["createdAt", "readAt", "title"]>>;
        sortOrder: import("zod").ZodDefault<import("zod").ZodEnum<["asc", "desc"]>>;
    }, "strip", import("zod").ZodTypeAny, {
        entity?: string;
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: "createdAt" | "title" | "readAt";
        sortOrder?: "asc" | "desc";
        read?: boolean;
    }, {
        entity?: string;
        search?: string;
        page?: unknown;
        limit?: unknown;
        sortBy?: "createdAt" | "title" | "readAt";
        sortOrder?: "asc" | "desc";
        read?: unknown;
    }>;
}
declare class MarkAsReadDto {
    static schema: import("zod").ZodObject<{
        read: import("zod").ZodDefault<import("zod").ZodBoolean>;
    }, "strip", import("zod").ZodTypeAny, {
        read?: boolean;
    }, {
        read?: boolean;
    }>;
}
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    create(body: CreateNotificationDto): Promise<{
        message: string;
        data: import("./notification.entity").Notification;
    }>;
    findAll(query: NotificationPaginationDto, userId: string): Promise<{
        message: string;
        data: import("./notification.entity").Notification[];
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
        data: import("./notification.entity").Notification;
    }>;
    markAsRead(id: string, body: MarkAsReadDto, userId: string): Promise<{
        message: string;
        data: import("./notification.entity").Notification;
    }>;
    markAllAsRead(userId: string): Promise<{
        message: string;
        data: {
            affected: number;
        };
    }>;
    countUnread(userId: string, entity?: string): Promise<{
        message: string;
        data: {
            count: number;
        };
    }>;
    remove(id: string, userId: string): Promise<{
        message: string;
    }>;
}
export {};
