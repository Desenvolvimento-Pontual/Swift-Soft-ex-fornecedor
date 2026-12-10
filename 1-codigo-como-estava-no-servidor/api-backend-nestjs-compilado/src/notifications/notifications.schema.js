"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.markAsReadSchema = exports.notificationPaginationSchema = exports.updateNotificationSchema = exports.createNotificationSchema = void 0;
const zod_1 = require("zod");
exports.createNotificationSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid({ message: 'validation.userId.required' }),
    title: zod_1.z
        .string({ required_error: 'validation.title.required' })
        .min(1, { message: 'validation.title.required' }),
    message: zod_1.z
        .string({ required_error: 'validation.message.required' })
        .min(1, { message: 'validation.message.required' }),
    entity: zod_1.z
        .string({ required_error: 'validation.entity.required' })
        .min(1, { message: 'validation.entity.required' })
        .optional()
        .nullable(),
    registerId: zod_1.z
        .string()
        .uuid({ message: 'validation.registerId.invalid_uuid' })
        .optional()
        .nullable(),
});
exports.updateNotificationSchema = zod_1.z.object({
    read: zod_1.z.boolean().optional(),
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.notificationPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    search: zod_1.z.string().optional(),
    read: zod_1.z
        .preprocess((val) => {
        if (val === 'true')
            return true;
        if (val === 'false')
            return false;
        return val;
    }, zod_1.z.boolean().optional())
        .optional(),
    entity: zod_1.z.string().optional(),
    sortBy: zod_1.z.enum(['createdAt', 'readAt', 'title']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.markAsReadSchema = zod_1.z.object({
    read: zod_1.z.boolean().default(true),
});
//# sourceMappingURL=notifications.schema.js.map