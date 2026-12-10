import { z } from 'zod';
export declare const createNotificationSchema: z.ZodObject<{
    userId: z.ZodString;
    title: z.ZodString;
    message: z.ZodString;
    entity: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    registerId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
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
export declare const updateNotificationSchema: z.ZodObject<{
    read: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    read?: boolean;
}, {
    read?: boolean;
}>;
export declare const notificationPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    read: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodBoolean>, boolean, unknown>>;
    entity: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "readAt", "title"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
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
export declare const markAsReadSchema: z.ZodObject<{
    read: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    read?: boolean;
}, {
    read?: boolean;
}>;
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
export type UpdateNotificationInput = z.infer<typeof updateNotificationSchema>;
export type NotificationPaginationInput = z.infer<typeof notificationPaginationSchema>;
export type MarkAsReadInput = z.infer<typeof markAsReadSchema>;
