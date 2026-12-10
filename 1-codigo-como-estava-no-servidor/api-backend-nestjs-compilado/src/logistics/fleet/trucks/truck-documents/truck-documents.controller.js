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
exports.TruckDocumentsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const rule_decorator_1 = require("../../../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../../../_common/decorators/user.decorator");
const multer_exception_filter_1 = require("../../../../_common/filters/multer-exception.filter");
const zod_validation_pipe_1 = require("../../../../_common/pipes/zod-validation.pipe");
const truck_documents_service_1 = require("./truck-documents.service");
const truck_documents_schema_1 = require("./truck-documents.schema");
let TruckDocumentsController = class TruckDocumentsController {
    constructor(truckDocumentsService) {
        this.truckDocumentsService = truckDocumentsService;
    }
    pickUploadedFile(files) {
        return files?.file?.[0] ?? files?.photo?.[0] ?? files?.document?.[0];
    }
    create(files, body, requesterId) {
        const file = this.pickUploadedFile(files);
        return this.truckDocumentsService.create(body, file, requesterId);
    }
    findAll(query, requesterId) {
        return this.truckDocumentsService.list(query, requesterId);
    }
    findOne(id, requesterId) {
        return this.truckDocumentsService.findOne(id, requesterId);
    }
    preview(id, requesterId, download, req, res) {
        return this.truckDocumentsService.preview(id, requesterId, req, res, download);
    }
    update(id, files, body, requesterId) {
        const file = this.pickUploadedFile(files);
        return this.truckDocumentsService.update(id, body, file, requesterId);
    }
    remove(id, requesterId) {
        return this.truckDocumentsService.remove(id, requesterId);
    }
};
exports.TruckDocumentsController = TruckDocumentsController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)(['fleet.truck_documents.create', 'fleet.logistics.read']),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, common_1.UseFilters)(multer_exception_filter_1.MulterExceptionFilter),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([
        { name: 'file', maxCount: 1 },
        { name: 'photo', maxCount: 1 },
        { name: 'document', maxCount: 1 },
    ], {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, truck_documents_schema_1.CreateTruckDocumentDto, String]),
    __metadata("design:returntype", void 0)
], TruckDocumentsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)(['fleet.truck_documents.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [truck_documents_schema_1.TruckDocumentPaginationDto, String]),
    __metadata("design:returntype", void 0)
], TruckDocumentsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)(['fleet.truck_documents.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TruckDocumentsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':id/preview'),
    (0, rule_decorator_1.Authz)(['fleet.truck_documents.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __param(2, (0, common_1.Query)('download')),
    __param(3, (0, common_1.Req)()),
    __param(4, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object, Object]),
    __metadata("design:returntype", void 0)
], TruckDocumentsController.prototype, "preview", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)(['fleet.truck_documents.update', 'fleet.logistics.read']),
    (0, common_1.UseFilters)(multer_exception_filter_1.MulterExceptionFilter),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([
        { name: 'file', maxCount: 1 },
        { name: 'photo', maxCount: 1 },
        { name: 'document', maxCount: 1 },
    ], {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.UploadedFiles)()),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, truck_documents_schema_1.UpdateTruckDocumentDto, String]),
    __metadata("design:returntype", void 0)
], TruckDocumentsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)(['fleet.truck_documents.delete', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TruckDocumentsController.prototype, "remove", null);
exports.TruckDocumentsController = TruckDocumentsController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('truck-documents'),
    __metadata("design:paramtypes", [truck_documents_service_1.TruckDocumentsService])
], TruckDocumentsController);
//# sourceMappingURL=truck-documents.controller.js.map