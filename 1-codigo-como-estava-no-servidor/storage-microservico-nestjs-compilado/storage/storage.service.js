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
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const path_1 = require("path");
const tokens_1 = require("../common/tokens");
let StorageService = class StorageService {
    constructor(driver) {
        this.driver = driver;
    }
    async putBuffer(buf, opts) {
        const etag = this.sha256(buf);
        const res = await this.driver.put({
            key: opts.key,
            body: buf,
            contentType: opts.contentType,
            contentLength: buf.length,
        });
        return { ...res, checksum: etag };
    }
    getStream(key) {
        return this.driver.getStream(key);
    }
    delete(key) {
        return this.driver.delete(key);
    }
    sha256(buf) {
        return (0, crypto_1.createHash)('sha256').update(buf).digest('hex');
    }
    static buildKey(folder, uuid, originalName) {
        const ext = (0, path_1.extname)(originalName) || '';
        const safeFolder = folder
            ? folder.replace(/\.\./g, '').replace(/^\/|\/$/g, '')
            : undefined;
        const today = new Date();
        const y = today.getFullYear();
        const m = String(today.getMonth() + 1).padStart(2, '0');
        const d = String(today.getDate()).padStart(2, '0');
        const base = `${y}/${m}/${d}/${uuid}${ext}`;
        return safeFolder ? `${safeFolder}/${base}` : base;
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(tokens_1.STORAGE_DRIVER_TOKEN)),
    __metadata("design:paramtypes", [Object])
], StorageService);
//# sourceMappingURL=storage.service.js.map