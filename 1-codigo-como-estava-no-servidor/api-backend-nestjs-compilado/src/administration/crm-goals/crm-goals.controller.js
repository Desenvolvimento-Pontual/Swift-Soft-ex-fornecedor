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
exports.CrmGoalsController = void 0;
const common_1 = require("@nestjs/common");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const zod_validation_pipe_1 = require("../../_common/pipes/zod-validation.pipe");
const crm_goals_service_1 = require("./crm-goals.service");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
let CrmGoalsController = class CrmGoalsController {
    constructor(service) {
        this.service = service;
    }
    create(body, userId) {
        return this.service.create(body, userId ?? null);
    }
    list(query) {
        return this.service.list(query);
    }
    update(id, body, userId) {
        return this.service.update(id, body, userId ?? null);
    }
    remove(id, body, userId) {
        return this.service.remove(id, body, userId ?? null);
    }
    history(id, query) {
        return this.service.history(id, query);
    }
};
exports.CrmGoalsController = CrmGoalsController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('orders.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], CrmGoalsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('orders.read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CrmGoalsController.prototype, "list", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('orders.create'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], CrmGoalsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('orders.create'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], CrmGoalsController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(':id/history'),
    (0, rule_decorator_1.Authz)('orders.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CrmGoalsController.prototype, "history", null);
exports.CrmGoalsController = CrmGoalsController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('crm-goals'),
    __metadata("design:paramtypes", [crm_goals_service_1.CrmGoalsService])
], CrmGoalsController);
//# sourceMappingURL=crm-goals.controller.js.map