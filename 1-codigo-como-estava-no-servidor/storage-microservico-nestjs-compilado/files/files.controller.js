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
exports.FilesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const files_service_1 = require("./files.service");
const upload_file_dto_1 = require("./dto/upload-file.dto");
const storage_service_1 = require("../storage/storage.service");
const config_1 = require("@nestjs/config");
const file_encoding_interceptor_1 = require("./file-encoding.interceptor");
let FilesController = class FilesController {
    constructor(files, storage, cfg) {
        this.files = files;
        this.storage = storage;
        this.maxFileBytes = (cfg.get('MAX_FILE_SIZE_MB', 600) || 600) * 1024 * 1024;
    }
    async upload(file, dto) {
        if (!file)
            throw new common_1.BadRequestException('Missing file field "file"');
        if (file.size > this.maxFileBytes)
            throw new common_1.PayloadTooLargeException('File too large');
        const saved = await this.files.upload(file, dto.folder, { compress: dto.compress === true });
        const streamUrl = `/files/${saved.id}/stream`;
        return { ...saved, streamUrl };
    }
    async meta(id) {
        const f = await this.files.getById(id);
        return f;
    }
    async stream(id, download, res) {
        const f = await this.files.getById(id);
        const got = await this.storage.getStream(f.key);
        res.setHeader('Content-Type', got.contentType || f.mimeType || 'application/octet-stream');
        if (got.contentLength)
            res.setHeader('Content-Length', String(got.contentLength));
        const dispType = download ? 'attachment' : 'inline';
        const safeName = encodeURIComponent(f.originalName);
        res.setHeader('Content-Disposition', `${dispType}; filename="${safeName}"`);
        got.stream.pipe(res);
    }
    async remove(id) {
        return this.files.deleteById(id);
    }
};
exports.FilesController = FilesController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: Number(process.env.MAX_FILE_SIZE_MB || 600) * 1024 * 1024 },
    }), file_encoding_interceptor_1.FileEncodingInterceptor),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, upload_file_dto_1.UploadFileDto]),
    __metadata("design:returntype", Promise)
], FilesController.prototype, "upload", null);
__decorate([
    (0, common_1.Get)(':id/meta'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FilesController.prototype, "meta", null);
__decorate([
    (0, common_1.Get)(':id/stream'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('download')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], FilesController.prototype, "stream", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FilesController.prototype, "remove", null);
exports.FilesController = FilesController = __decorate([
    (0, common_1.Controller)('files'),
    __metadata("design:paramtypes", [files_service_1.FilesService,
        storage_service_1.StorageService,
        config_1.ConfigService])
], FilesController);
//# sourceMappingURL=files.controller.js.map