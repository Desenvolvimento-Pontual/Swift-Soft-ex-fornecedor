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
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const storage_service_1 = require("../storage/storage.service");
const crypto_1 = require("crypto");
let FilesService = class FilesService {
    constructor(prisma, storage) {
        this.prisma = prisma;
        this.storage = storage;
    }
    normalizeFileName(originalName) {
        try {
            if (originalName.includes('%')) {
                return decodeURIComponent(originalName);
            }
            if (originalName.includes('Ã')) {
                return Buffer.from(originalName, 'latin1').toString('utf8');
            }
            return originalName;
        }
        catch (error) {
            return originalName;
        }
    }
    async upload(file, folder, opts) {
        const normalizedName = this.normalizeFileName(file.originalname);
        const wantsCompress = !!opts?.compress;
        const isImage = (file.mimetype || '').startsWith('image/');
        const isSkippable = /image\/(gif|svg\+xml)/.test(file.mimetype || '');
        let buf = file.buffer;
        let mime = file.mimetype || 'application/octet-stream';
        let size = file.size;
        if (wantsCompress && isImage && !isSkippable) {
            const sharpMod = await Promise.resolve().then(() => require('sharp'));
            const sharp = sharpMod.default || sharpMod;
            const img = sharp(buf).rotate();
            const meta = await img.metadata();
            const MAX_SIDE = 4096;
            if ((meta.width ?? 0) > MAX_SIDE || (meta.height ?? 0) > MAX_SIDE) {
                img.resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true });
            }
            if (/^image\/jpe?g$/i.test(mime)) {
                img.jpeg({ quality: 82, mozjpeg: true });
            }
            else if (/^image\/png$/i.test(mime)) {
                img.png({ compressionLevel: 9, palette: true });
            }
            else if (/^image\/webp$/i.test(mime)) {
                img.webp({ quality: 80 });
            }
            else {
            }
            const out = await img.toBuffer();
            if (out.length > 0 && out.length < buf.length) {
                buf = out;
                size = out.length;
            }
        }
        const key = storage_service_1.StorageService.buildKey(folder, (0, crypto_1.randomUUID)(), normalizedName);
        const saved = await this.storage.putBuffer(buf, {
            key,
            contentType: mime,
        });
        return this.prisma.file.create({
            data: {
                driver: process.env.STORAGE_DRIVER || 'local',
                bucket: process.env.S3_BUCKET || null,
                key: saved.key,
                path: saved.path || null,
                originalName: normalizedName,
                mimeType: mime,
                size,
                etag: saved.etag || null,
                checksum: saved.checksum || null,
                metadata: {},
            },
        });
    }
    async getById(id) {
        const f = await this.prisma.file.findUnique({ where: { id } });
        if (!f)
            throw new common_1.NotFoundException('File not found');
        return f;
    }
    async deleteById(id) {
        const f = await this.getById(id);
        await this.storage.delete(f.key);
        await this.prisma.file.delete({ where: { id } });
        return { ok: true };
    }
};
exports.FilesService = FilesService;
exports.FilesService = FilesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, storage_service_1.StorageService])
], FilesService);
//# sourceMappingURL=files.service.js.map