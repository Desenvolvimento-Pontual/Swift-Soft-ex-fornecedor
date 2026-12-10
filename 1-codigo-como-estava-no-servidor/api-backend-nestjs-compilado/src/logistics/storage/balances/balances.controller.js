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
exports.StorageBalancesController = void 0;
const common_1 = require("@nestjs/common");
const rule_decorator_1 = require("../../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../../_common/decorators/user.decorator");
const zod_validation_pipe_1 = require("../../../_common/pipes/zod-validation.pipe");
const schemas_1 = require("../common/schemas");
const balances_service_1 = require("./balances.service");
let StorageBalancesController = class StorageBalancesController {
    constructor(balancesService) {
        this.balancesService = balancesService;
    }
    create(body, requesterId) {
        return this.balancesService.createBalance(body, requesterId);
    }
    list(query, requesterId) {
        return this.balancesService.listBalances(query, requesterId);
    }
    find(id, requesterId) {
        return this.balancesService.findBalance(id, requesterId);
    }
    update(id, body, requesterId) {
        return this.balancesService.updateBalance(id, body, requesterId);
    }
    remove(id, requesterId) {
        return this.balancesService.removeBalance(id, requesterId);
    }
    reconcile(id, body, requesterId) {
        return this.balancesService.reconcileBalance(id, body, requesterId);
    }
};
exports.StorageBalancesController = StorageBalancesController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('storage.stock_balances.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [schemas_1.CreateStorageBalanceDto, String]),
    __metadata("design:returntype", void 0)
], StorageBalancesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)(['storage.stock_balances.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [schemas_1.StorageBalancePaginationDto, String]),
    __metadata("design:returntype", void 0)
], StorageBalancesController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)(['storage.stock_balances.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], StorageBalancesController.prototype, "find", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('storage.stock_balances.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, schemas_1.UpdateStorageBalanceDto, String]),
    __metadata("design:returntype", void 0)
], StorageBalancesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('storage.stock_balances.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], StorageBalancesController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/reconcile'),
    (0, rule_decorator_1.Authz)('storage.stock_balances.reconcile'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, schemas_1.ReconcileStorageBalanceDto, String]),
    __metadata("design:returntype", void 0)
], StorageBalancesController.prototype, "reconcile", null);
exports.StorageBalancesController = StorageBalancesController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('storage/balances'),
    __metadata("design:paramtypes", [balances_service_1.StorageBalancesService])
], StorageBalancesController);
//# sourceMappingURL=balances.controller.js.map