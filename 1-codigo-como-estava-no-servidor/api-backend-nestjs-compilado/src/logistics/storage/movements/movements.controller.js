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
exports.StorageMovementsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const rule_decorator_1 = require("../../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../../_common/decorators/user.decorator");
const multer_exception_filter_1 = require("../../../_common/filters/multer-exception.filter");
const zod_validation_pipe_1 = require("../../../_common/pipes/zod-validation.pipe");
const storage_client_service_1 = require("../../../_common/storage-client/storage-client.service");
const schemas_1 = require("../common/schemas");
const movements_service_1 = require("./movements.service");
let StorageMovementsController = class StorageMovementsController {
    constructor(movementsService, storage) {
        this.movementsService = movementsService;
        this.storage = storage;
    }
    create(body, requesterId) {
        return this.movementsService.createMovement(body, requesterId);
    }
    list(query, requesterId) {
        return this.movementsService.listMovements(query, requesterId);
    }
    find(id, requesterId) {
        return this.movementsService.findMovement(id, requesterId);
    }
    update(id, body, requesterId) {
        return this.movementsService.updateMovement(id, body, requesterId);
    }
    async uploadDocument(id, files, body, requesterId, res) {
        const file = files?.file?.[0];
        if (!file) {
            throw new common_1.BadRequestException('Arquivo obrigatorio no campo file');
        }
        const uploaded = await this.storage.upload(file, 'storage/movement-documents', false);
        if (!uploaded?.id) {
            throw new common_1.BadRequestException('Falha ao obter id do arquivo enviado');
        }
        const parsed = body;
        const result = await this.movementsService.attachOrReplaceDocumentFromUpload(id, {
            ...parsed,
            sourceDocumentId: uploaded.id,
            sourceDocumentUrl: uploaded.streamUrl ?? null,
        }, requesterId);
        res.status(parsed.documentId ? common_1.HttpStatus.OK : common_1.HttpStatus.CREATED);
        return result;
    }
    listDocuments(id, requesterId) {
        return this.movementsService.listMovementDocuments(id, requesterId);
    }
    removeDocument(id, documentId, requesterId) {
        return this.movementsService.removeMovementDocument(id, documentId, requesterId);
    }
    updateDocument(id, documentId, body, requesterId) {
        return this.movementsService.updateMovementDocument(id, documentId, body, requesterId);
    }
    async previewDocument(id, documentId, requesterId, download, req, res) {
        const document = await this.movementsService.getMovementDocumentForPreview(id, documentId, requesterId);
        const fileId = document.documentReferenceId ??
            document.documentUrl?.match(/\/files\/([^/]+)\/stream/)?.[1] ??
            null;
        if (!fileId) {
            throw new common_1.BadRequestException('Documento sem referencia valida para preview');
        }
        const etag = `"${fileId}"`;
        res.setHeader('ETag', etag);
        res.setHeader('Vary', 'Authorization');
        if (req.headers['if-none-match'] === etag) {
            res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
            return res.status(304).end();
        }
        res.setHeader('Cache-Control', 'private, no-cache');
        return this.storage.pipeStreamToResponse(fileId, res, download);
    }
    remove(id, requesterId) {
        return this.movementsService.removeMovement(id, requesterId);
    }
};
exports.StorageMovementsController = StorageMovementsController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('storage.stock_movements.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [schemas_1.CreateStorageMovementDto, String]),
    __metadata("design:returntype", void 0)
], StorageMovementsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)(['storage.stock_movements.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [schemas_1.StorageMovementPaginationDto, String]),
    __metadata("design:returntype", void 0)
], StorageMovementsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)(['storage.stock_movements.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], StorageMovementsController.prototype, "find", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('storage.stock_movements.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, schemas_1.UpdateStorageMovementDto, String]),
    __metadata("design:returntype", void 0)
], StorageMovementsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/documents/upload'),
    (0, rule_decorator_1.Authz)('storage.stock_movements.update'),
    (0, common_1.UseFilters)(multer_exception_filter_1.MulterExceptionFilter),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileFieldsInterceptor)([{ name: 'file', maxCount: 1 }], {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.UploadedFiles)()),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, user_decorator_1.User)('userId')),
    __param(4, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, schemas_1.UploadStorageMovementDocumentDto, String, Object]),
    __metadata("design:returntype", Promise)
], StorageMovementsController.prototype, "uploadDocument", null);
__decorate([
    (0, common_1.Get)(':id/documents'),
    (0, rule_decorator_1.Authz)(['storage.stock_movements.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], StorageMovementsController.prototype, "listDocuments", null);
__decorate([
    (0, common_1.Delete)(':id/documents/:documentId'),
    (0, rule_decorator_1.Authz)('storage.stock_movements.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('documentId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], StorageMovementsController.prototype, "removeDocument", null);
__decorate([
    (0, common_1.Patch)(':id/documents/:documentId'),
    (0, rule_decorator_1.Authz)('storage.stock_movements.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('documentId', new common_1.ParseUUIDPipe())),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, schemas_1.UpdateStorageMovementDocumentDto, String]),
    __metadata("design:returntype", void 0)
], StorageMovementsController.prototype, "updateDocument", null);
__decorate([
    (0, common_1.Get)(':id/documents/:documentId/preview'),
    (0, rule_decorator_1.Authz)(['storage.stock_movements.read', 'fleet.logistics.read']),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('documentId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __param(3, (0, common_1.Query)('download')),
    __param(4, (0, common_1.Req)()),
    __param(5, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], StorageMovementsController.prototype, "previewDocument", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('storage.stock_movements.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], StorageMovementsController.prototype, "remove", null);
exports.StorageMovementsController = StorageMovementsController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('storage/movements'),
    __metadata("design:paramtypes", [movements_service_1.StorageMovementsService,
        storage_client_service_1.StorageClientService])
], StorageMovementsController);
//# sourceMappingURL=movements.controller.js.map