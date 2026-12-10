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
exports.StorageFacilitiesController = void 0;
const common_1 = require("@nestjs/common");
const rule_decorator_1 = require("../../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../../_common/decorators/user.decorator");
const zod_validation_pipe_1 = require("../../../_common/pipes/zod-validation.pipe");
const schemas_1 = require("../common/schemas");
const facilities_service_1 = require("./facilities.service");
let StorageFacilitiesController = class StorageFacilitiesController {
    constructor(facilitiesService) {
        this.facilitiesService = facilitiesService;
    }
    create(body, requesterId) {
        return this.facilitiesService.createFacility(body, requesterId);
    }
    list(query, requesterId) {
        return this.facilitiesService.listFacilities(query, requesterId);
    }
    find(id, requesterId) {
        return this.facilitiesService.findFacility(id, requesterId);
    }
    update(id, body, requesterId) {
        return this.facilitiesService.updateFacility(id, body, requesterId);
    }
    remove(id, requesterId) {
        return this.facilitiesService.removeFacility(id, requesterId);
    }
};
exports.StorageFacilitiesController = StorageFacilitiesController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('storage.facilities.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [schemas_1.CreateFacilityDto, String]),
    __metadata("design:returntype", void 0)
], StorageFacilitiesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)(['storage.facilities.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [schemas_1.FacilityPaginationDto, String]),
    __metadata("design:returntype", void 0)
], StorageFacilitiesController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)(['storage.facilities.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], StorageFacilitiesController.prototype, "find", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('storage.facilities.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, schemas_1.UpdateFacilityDto, String]),
    __metadata("design:returntype", void 0)
], StorageFacilitiesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('storage.facilities.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], StorageFacilitiesController.prototype, "remove", null);
exports.StorageFacilitiesController = StorageFacilitiesController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('storage/facilities'),
    __metadata("design:paramtypes", [facilities_service_1.StorageFacilitiesService])
], StorageFacilitiesController);
//# sourceMappingURL=facilities.controller.js.map