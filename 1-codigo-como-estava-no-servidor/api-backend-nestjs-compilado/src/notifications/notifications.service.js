"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const nestjs_i18n_1 = require("nestjs-i18n");
const crypto = __importStar(require("node:crypto"));
const notification_entity_1 = require("./notification.entity");
const realtime_service_1 = require("../_common/realtime/realtime.service");
let NotificationsService = class NotificationsService {
    constructor(notificationsRepo, i18n, realtime) {
        this.notificationsRepo = notificationsRepo;
        this.i18n = i18n;
        this.realtime = realtime;
    }
    getLang() {
        return nestjs_i18n_1.I18nContext.current()?.lang;
    }
    async create(data) {
        const lang = this.getLang();
        const notification = {
            id: crypto.randomUUID(),
            userId: data.userId,
            title: data.title,
            message: data.message,
            entity: data.entity ?? null,
            registerId: data.registerId ?? null,
            read: false,
            readAt: null,
        };
        await this.notificationsRepo.insert(notification);
        const created = await this.notificationsRepo.findOne({
            where: { id: notification.id },
            relations: ['user'],
        });
        this.realtime.emitToUser(data.userId, 'notification:new', {
            id: created?.id,
            title: created?.title,
            message: created?.message,
            entity: created?.entity,
            registerId: created?.registerId,
            read: created?.read,
            createdAt: created?.createdAt,
        });
        const unreadCount = await this.countUnread(data.userId);
        this.realtime.emitToUser(data.userId, 'notification:unread_count', {
            count: unreadCount,
        });
        const message = await this.i18n.translate('notifications.created', {
            lang,
        });
        return { message, data: created };
    }
    async createMany(userIds, title, message, entity, registerId) {
        const lang = this.getLang();
        if (userIds.length === 0) {
            throw new common_1.BadRequestException(await this.i18n.translate('notifications.userIds_required', { lang }));
        }
        const notifications = userIds.map((userId) => ({
            id: crypto.randomUUID(),
            userId,
            title,
            message,
            entity: entity ?? null,
            registerId: registerId ?? null,
            read: false,
            readAt: null,
        }));
        await this.notificationsRepo.insert(notifications);
        const userIdsSet = new Set(userIds);
        for (const userId of userIdsSet) {
            this.realtime.emitToUser(userId, 'notification:new', {
                title,
                message,
                entity: entity ?? null,
                registerId: registerId ?? null,
                read: false,
            });
            const unreadCount = await this.countUnread(userId);
            this.realtime.emitToUser(userId, 'notification:unread_count', {
                count: unreadCount,
            });
        }
        const translatedMessage = await this.i18n.translate('notifications.created_many', {
            lang,
            args: { count: notifications.length },
        });
        return {
            message: translatedMessage,
            data: { count: notifications.length },
        };
    }
    async findAll(userId, query) {
        const lang = this.getLang();
        const { page = 1, limit = 10, search, read, entity, sortBy = 'createdAt', sortOrder = 'desc', } = query;
        const skip = (page - 1) * limit;
        const qb = this.notificationsRepo
            .createQueryBuilder('n')
            .where('n.user_id = :userId', { userId })
            .andWhere('n.deleted_at IS NULL');
        if (read !== undefined) {
            qb.andWhere('n.read = :read', { read });
        }
        if (entity) {
            qb.andWhere('n.entity = :entity', { entity });
        }
        if (search) {
            qb.andWhere(new typeorm_2.Brackets((w) => {
                w.where('n.title ILIKE :s', { s: `%${search}%` }).orWhere('n.message ILIKE :s', { s: `%${search}%` });
            }));
        }
        qb.orderBy(`n.${sortBy}`, sortOrder.toUpperCase())
            .skip(skip)
            .take(limit);
        const [notifications, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        const pagination = {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        };
        const message = notifications.length > 0
            ? await this.i18n.translate('notifications.listed', { lang })
            : await this.i18n.translate('notifications.empty', { lang });
        return { message, data: notifications, pagination };
    }
    async findOne(id, userId) {
        const lang = this.getLang();
        const notification = await this.notificationsRepo.findOne({
            where: { id, userId, deletedAt: (0, typeorm_2.IsNull)() },
            relations: ['user'],
        });
        if (!notification) {
            throw new common_1.NotFoundException(await this.i18n.translate('notifications.not_found', {
                lang,
                args: { id },
            }));
        }
        const message = await this.i18n.translate('notifications.found', { lang });
        return { message, data: notification };
    }
    async markAsRead(id, userId, read = true) {
        const lang = this.getLang();
        const notification = await this.notificationsRepo.findOne({
            where: { id, userId, deletedAt: (0, typeorm_2.IsNull)() },
        });
        if (!notification) {
            throw new common_1.NotFoundException(await this.i18n.translate('notifications.not_found', {
                lang,
                args: { id },
            }));
        }
        await this.notificationsRepo.update({ id }, {
            read,
            readAt: read ? new Date() : null,
        });
        const updated = await this.notificationsRepo.findOne({
            where: { id },
            relations: ['user'],
        });
        this.realtime.emitToUser(userId, 'notification:updated', {
            id: updated?.id,
            read: updated?.read,
            readAt: updated?.readAt,
        });
        const unreadCount = await this.countUnread(userId);
        this.realtime.emitToUser(userId, 'notification:unread_count', {
            count: unreadCount,
        });
        const message = read
            ? await this.i18n.translate('notifications.marked_as_read', { lang })
            : await this.i18n.translate('notifications.marked_as_unread', { lang });
        return { message, data: updated };
    }
    async markAllAsRead(userId) {
        const lang = this.getLang();
        const result = await this.notificationsRepo
            .createQueryBuilder()
            .update()
            .set({
            read: true,
            readAt: () => 'CURRENT_TIMESTAMP',
        })
            .where('user_id = :userId', { userId })
            .andWhere('deleted_at IS NULL')
            .andWhere('read = false')
            .execute();
        this.realtime.emitToUser(userId, 'notification:all_read', {
            affected: result.affected ?? 0,
        });
        this.realtime.emitToUser(userId, 'notification:unread_count', {
            count: 0,
        });
        const message = await this.i18n.translate('notifications.all_marked_as_read', {
            lang,
            args: { count: result.affected ?? 0 },
        });
        return { message, data: { affected: result.affected ?? 0 } };
    }
    async remove(id, userId) {
        const lang = this.getLang();
        const notification = await this.notificationsRepo.findOne({
            where: { id, userId, deletedAt: (0, typeorm_2.IsNull)() },
        });
        if (!notification) {
            throw new common_1.NotFoundException(await this.i18n.translate('notifications.not_found', {
                lang,
                args: { id },
            }));
        }
        await this.notificationsRepo.update({ id }, { deletedAt: new Date() });
        this.realtime.emitToUser(userId, 'notification:deleted', {
            id,
        });
        const unreadCount = await this.countUnread(userId);
        this.realtime.emitToUser(userId, 'notification:unread_count', {
            count: unreadCount,
        });
        const message = await this.i18n.translate('notifications.deleted', {
            lang,
        });
        return { message };
    }
    async countUnread(userId, entity) {
        const qb = this.notificationsRepo
            .createQueryBuilder('n')
            .where('n.user_id = :userId', { userId })
            .andWhere('n.deleted_at IS NULL')
            .andWhere('n.read = false');
        if (entity) {
            qb.andWhere('n.entity = :entity', { entity });
        }
        return qb.getCount();
    }
    async findByEntityAndRegister(entity, registerId, userId) {
        const qb = this.notificationsRepo
            .createQueryBuilder('n')
            .where('n.entity = :entity', { entity })
            .andWhere('n.register_id = :registerId', { registerId })
            .andWhere('n.deleted_at IS NULL');
        if (userId) {
            qb.andWhere('n.user_id = :userId', { userId });
        }
        return qb.getMany();
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        nestjs_i18n_1.I18nService,
        realtime_service_1.RealtimeService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map