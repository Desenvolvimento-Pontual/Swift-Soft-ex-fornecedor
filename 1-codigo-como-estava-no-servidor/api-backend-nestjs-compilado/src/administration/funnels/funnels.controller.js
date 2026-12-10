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
exports.FunnelsController = void 0;
const common_1 = require("@nestjs/common");
const funnels_service_1 = require("./funnels.service");
const zod_validation_pipe_1 = require("../../_common/pipes/zod-validation.pipe");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
let FunnelsController = class FunnelsController {
    constructor(funnelsService) {
        this.funnelsService = funnelsService;
    }
    create(body, userId) {
        return this.funnelsService.create(body, userId);
    }
    findAll(query) {
        return this.funnelsService.findAll(query);
    }
    history(id, page, limit, requesterId) {
        return this.funnelsService.history({
            id,
            page: page,
            limit: limit,
            requesterId,
        });
    }
    listStages(id) {
        return this.funnelsService.listStagesByFunnelId(id);
    }
    findOne(id) {
        return this.funnelsService.findOne(id);
    }
    update(id, body, requesterId) {
        return this.funnelsService.update(id, body, requesterId);
    }
    replace(id, body, requesterId) {
        return this.funnelsService.update(id, body, requesterId);
    }
    remove(id, requesterId) {
        return this.funnelsService.remove(id, requesterId);
    }
    softDelete(id, requesterId) {
        return this.funnelsService.softDelete(id, requesterId);
    }
};
exports.FunnelsController = FunnelsController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('funnels.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('funnels.read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id/history'),
    (0, rule_decorator_1.Authz)('funnels.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, String]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "history", null);
__decorate([
    (0, common_1.Get)(':id/stages'),
    (0, rule_decorator_1.Authz)('funnels.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "listStages", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)('funnels.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('funnels.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "update", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, rule_decorator_1.Authz)('funnels.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "replace", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('funnels.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "remove", null);
__decorate([
    (0, common_1.Patch)(':id/soft-delete'),
    (0, rule_decorator_1.Authz)('funnels.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], FunnelsController.prototype, "softDelete", null);
exports.FunnelsController = FunnelsController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('funnels'),
    __metadata("design:paramtypes", [funnels_service_1.FunnelsService])
], FunnelsController);
//# sourceMappingURL=funnels.controller.js.map