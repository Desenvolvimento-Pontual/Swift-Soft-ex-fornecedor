"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const users_service_1 = require("./users.service");
const users_schema_1 = require("./users.schema");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
const roles_service_1 = require("../roles/roles.service");
const jwt_auth_guard_1 = require("../../auth/guards/jwt-auth.guard");
const account_block_service_1 = require("../../auth/account-block.service");
const nestjs_i18n_1 = require("nestjs-i18n");
const storage_client_service_1 = require("../../_common/storage-client/storage-client.service");
const multer_exception_filter_1 = require("../../_common/filters/multer-exception.filter");
class CreateUserDto {
}
CreateUserDto.schema = users_schema_1.createUserSchema;
class UpdateUserDto {
}
UpdateUserDto.schema = users_schema_1.updateUserSchema;
class PaginationDto {
}
PaginationDto.schema = users_schema_1.paginationSchema;
class AddExtraRuleDto {
}
AddExtraRuleDto.schema = users_schema_1.addExtraRuleSchema;
class UpdateExtraRuleDto {
}
UpdateExtraRuleDto.schema = users_schema_1.updateExtraRuleSchema;
let UsersController = class UsersController {
    constructor(usersService, rolesService, blocks, i18n, storage) {
        this.usersService = usersService;
        this.rolesService = rolesService;
        this.blocks = blocks;
        this.i18n = i18n;
        this.storage = storage;
    }
    async create(avatar, body, currentUserId) {
        const result = await this.usersService.create(body, currentUserId);
        const createdUserId = result?.data?.id;
        if (avatar && createdUserId) {
            const saved = await this.storage.upload(avatar, 'avatars', true);
            await this.usersService.updateAvatarId(createdUserId, saved.id);
            result.data.avatarFileId = saved.id;
            result.data.avatarStream = saved.streamUrl;
        }
        return result;
    }
    async findAll(query, requesterId) {
        return this.usersService.findAllDynamic(query, { requesterId });
    }
    async findOne(id, requesterId) {
        return this.usersService.findOneDynamic(id, requesterId);
    }
    async getMyProfile(requesterId) {
        return this.usersService.findOneDynamic(requesterId, requesterId);
    }
    async getMyExtraRules(userId) {
        return this.rolesService.listUserExtraRules(userId, userId);
    }
    async update(id, avatar, raw, requesterId) {
        let previous = null;
        if (avatar) {
            previous = await this.usersService.getAvatarMeta(id);
        }
        const bodySanitized = await this.usersService.sanitizeUpdatePayload(raw, requesterId);
        const body = await UpdateUserDto.schema.parseAsync(bodySanitized);
        const result = await this.usersService.updateDynamic(id, body, {
            requesterId,
        });
        if (avatar) {
            const saved = await this.storage.upload(avatar, 'avatars', true);
            await this.usersService.updateAvatarId(id, saved.id);
            if (previous?.avatarFileId) {
                try {
                    await this.storage.delete(previous.avatarFileId);
                }
                catch { }
            }
            result.data.avatarFileId = saved.id;
        }
        return result;
    }
    remove(id, requesterId) {
        return this.usersService.remove(id, requesterId);
    }
    listUserCustomers(id) {
        return this.usersService.listUserCustomers(id);
    }
    addUserCustomer(id, body) {
        return this.usersService.addUserCustomer(id, body.customerId);
    }
    removeUserCustomer(id, customerId) {
        return this.usersService.removeUserCustomer(id, customerId);
    }
    getUserRole(id) {
        return this.rolesService.getUserRole(id);
    }
    getUserExtraRules(id, requesterId) {
        return this.rolesService.listUserExtraRules(id, requesterId);
    }
    addUserExtraRule(id, body, requesterId) {
        const { ruleId, source, expiresAt } = body;
        return this.rolesService.addRuleToUser(id, ruleId, requesterId, {
            source,
            expiresAt: expiresAt ?? null,
        });
    }
    updateUserExtraRule(id, ruleId, body, requesterId) {
        const { source, expiresAt } = body;
        return this.rolesService.updateRuleForUser(id, ruleId, requesterId, {
            ...(source !== undefined && { source }),
            ...(expiresAt !== undefined && { expiresAt }),
        });
    }
    removeUserExtraRule(id, ruleId, requesterId) {
        return this.rolesService.removeRuleFromUser(id, ruleId, requesterId);
    }
    setRole(id, roleId, requesterId) {
        return this.rolesService.setUserRole(id, roleId, requesterId);
    }
    clearRole(id, requesterId) {
        return this.rolesService.clearUserRole(id, requesterId);
    }
    async blockUser(id, adminId, body) {
        const lang = nestjs_i18n_1.I18nContext.current()?.lang;
        const user = await this.usersService.getBasicForBlock(id);
        if (!user) {
            return {
                message: await this.i18n.translate('users.not_found', { lang }),
            };
        }
        const info = {
            blockedAt: new Date().toISOString(),
            blockedBy: adminId,
            reason: body?.reason,
            until: body?.until ?? null,
        };
        await this.blocks.blockByUser(user.id, info, user.email);
        return {
            message: (await this.i18n.translate('auth.account_blocked', { lang })) ||
                'Conta bloqueada.',
            data: { userId: user.id, ...info },
        };
    }
    async unblockUser(id) {
        const user = await this.usersService.getBasicForBlock(id);
        if (user)
            await this.blocks.unblockByUser(user.id, user.email);
        return { message: 'Conta desbloqueada.' };
    }
    async updateAvatar(id, avatar) {
        if (!avatar) {
            throw new common_1.BadRequestException('Arquivo de avatar não fornecido.');
        }
        const previous = await this.usersService.getAvatarMeta(id);
        const saved = await this.storage.upload(avatar, 'avatars', true);
        await this.usersService.updateAvatarId(id, saved.id);
        if (previous?.avatarFileId) {
            try {
                await this.storage.delete(previous.avatarFileId);
            }
            catch { }
        }
        return {
            message: 'Avatar atualizado com sucesso.',
            data: {
                avatarFileId: saved.id,
                avatarStream: saved.streamUrl,
            },
        };
    }
    async streamAvatar(id, download, version, req, res) {
        const user = await this.usersService.getAvatarMeta(id);
        if (!user?.avatarFileId) {
            return res.status(404).json({ message: 'Usuário sem avatar.' });
        }
        const currentVersion = user.avatarFileId;
        const etag = `"${currentVersion}"`;
        res.setHeader('ETag', etag);
        res.setHeader('Vary', 'Authorization');
        if (version === currentVersion) {
            res.setHeader('Cache-Control', 'private, max-age=31536000, immutable');
            return this.storage.pipeStreamToResponse(user.avatarFileId, res, download);
        }
        if (req.headers['if-none-match'] === etag) {
            res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
            return res.status(304).end();
        }
        res.setHeader('Cache-Control', 'private, no-cache');
        return this.storage.pipeStreamToResponse(user.avatarFileId, res, download);
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('users.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_1.UseFilters)(multer_exception_filter_1.MulterExceptionFilter),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('avatar', {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateUserDto, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('users.read'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PaginationDto, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)('users.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('me/profile'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getMyProfile", null);
__decorate([
    (0, common_1.Get)('me/extra-rules'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getMyExtraRules", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('users.update'),
    (0, common_1.UseFilters)(multer_exception_filter_1.MulterExceptionFilter),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('avatar', {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('users.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(':id/customers'),
    (0, rule_decorator_1.Authz)('users.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "listUserCustomers", null);
__decorate([
    (0, common_1.Post)(':id/customers'),
    (0, rule_decorator_1.Authz)('users.update'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "addUserCustomer", null);
__decorate([
    (0, common_1.Delete)(':id/customers/:customerId'),
    (0, rule_decorator_1.Authz)('users.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('customerId', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "removeUserCustomer", null);
__decorate([
    (0, common_1.Get)(':id/role'),
    (0, rule_decorator_1.Authz)('users.role.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "getUserRole", null);
__decorate([
    (0, common_1.Get)(':id/extra-rules'),
    (0, rule_decorator_1.Authz)('users.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "getUserExtraRules", null);
__decorate([
    (0, common_1.Post)(':id/extra-rules'),
    (0, rule_decorator_1.Authz)('users.update'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, AddExtraRuleDto, String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "addUserExtraRule", null);
__decorate([
    (0, common_1.Patch)(':id/extra-rules/:ruleId'),
    (0, rule_decorator_1.Authz)('users.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('ruleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, UpdateExtraRuleDto, String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "updateUserExtraRule", null);
__decorate([
    (0, common_1.Delete)(':id/extra-rules/:ruleId'),
    (0, rule_decorator_1.Authz)('users.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('ruleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "removeUserExtraRule", null);
__decorate([
    (0, common_1.Put)(':id/role/:roleId'),
    (0, rule_decorator_1.Authz)('users.role.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('roleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "setRole", null);
__decorate([
    (0, common_1.Delete)(':id/role'),
    (0, rule_decorator_1.Authz)('users.role.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "clearRole", null);
__decorate([
    (0, common_1.Put)(':id/block'),
    (0, rule_decorator_1.Authz)('users.block_access'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "blockUser", null);
__decorate([
    (0, common_1.Delete)(':id/block'),
    (0, rule_decorator_1.Authz)('users.unblock_access'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "unblockUser", null);
__decorate([
    (0, common_1.Put)(':id/avatar'),
    (0, rule_decorator_1.Authz)('users.avatar.update'),
    (0, common_1.UseFilters)(multer_exception_filter_1.MulterExceptionFilter),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('avatar', {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateAvatar", null);
__decorate([
    (0, common_1.Get)(':id/avatar'),
    (0, rule_decorator_1.Authz)('users.avatar.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Query)('download')),
    __param(2, (0, common_1.Query)('v')),
    __param(3, (0, common_1.Req)()),
    __param(4, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "streamAvatar", null);
exports.UsersController = UsersController = __decorate([
    (0, common_1.Controller)('users'),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        roles_service_1.RolesService,
        account_block_service_1.AccountBlockService,
        nestjs_i18n_1.I18nService,
        storage_client_service_1.StorageClientService])
], UsersController);
//# sourceMappingURL=users.controller.js.map