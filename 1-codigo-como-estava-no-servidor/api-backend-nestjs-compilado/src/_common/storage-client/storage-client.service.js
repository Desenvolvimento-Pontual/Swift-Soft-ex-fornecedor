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
var StorageClientService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageClientService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const rxjs_1 = require("rxjs");
let StorageClientService = StorageClientService_1 = class StorageClientService {
    constructor(http, cfg) {
        this.http = http;
        this.logger = new common_1.Logger(StorageClientService_1.name);
        const base = cfg.get('STORAGE_BASE_URL');
        this.apiKey = cfg.get('STORAGE_API_KEY') || '';
        this.uploadTimeoutMs =
            Number(cfg.get('STORAGE_UPLOAD_TIMEOUT_MS')) || 120000;
        if (!base)
            throw new Error('STORAGE_BASE_URL não definido');
        if (!this.apiKey)
            throw new Error('STORAGE_API_KEY não definido');
    }
    async upload(file, folder = 'avatars', compress = false, isPrivate = true) {
        const FormData = require('form-data');
        const form = new FormData();
        if (file.stream) {
            form.append('file', file.stream, {
                filename: file.originalname,
                contentType: file.mimetype,
            });
        }
        else {
            form.append('file', file.buffer, {
                filename: file.originalname,
                contentType: file.mimetype,
            });
        }
        form.append('folder', folder);
        if (compress) {
            form.append('compress', 'true');
        }
        if (isPrivate) {
            form.append('private', 'true');
        }
        let res;
        try {
            res = await (0, rxjs_1.lastValueFrom)(this.http.post('/files', form, {
                headers: { 'x-api-key': this.apiKey, ...form.getHeaders() },
                maxContentLength: Infinity,
                maxBodyLength: Infinity,
                timeout: this.uploadTimeoutMs,
                validateStatus: () => true,
            }));
        }
        catch (error) {
            if (error?.code === 'ECONNABORTED') {
                throw new Error(`Storage upload timeout após ${this.uploadTimeoutMs}ms. Verifique conexão com STORAGE_BASE_URL.`);
            }
            throw error;
        }
        if (res.status >= 400) {
            throw new Error(`Storage upload failed (${res.status}): ${JSON.stringify(res.data)}`);
        }
        return res.data;
    }
    async delete(fileId) {
        const res = await (0, rxjs_1.lastValueFrom)(this.http.delete(`/files/${fileId}`, {
            headers: { 'x-api-key': this.apiKey },
            validateStatus: () => true,
        }));
        if (res.status >= 400) {
            throw new Error(`Storage delete failed (${res.status}): ${JSON.stringify(res.data)}`);
        }
        return res.data;
    }
    async pipeStreamToResponse(fileId, res, opts) {
        const download = typeof opts === 'string' ? opts : opts?.download;
        const range = typeof opts === 'object' ? opts?.range : undefined;
        const headers = { 'x-api-key': this.apiKey };
        if (range)
            headers['Range'] = range;
        const axiosRes = await (0, rxjs_1.lastValueFrom)(this.http.get(`/files/${fileId}/stream`, {
            headers,
            responseType: 'stream',
            params: download ? { download } : undefined,
            validateStatus: () => true,
        }));
        if (axiosRes.status >= 400) {
            this.logger.warn(`GET /files/${fileId}/stream -> ${axiosRes.status} (repassado ao cliente)`);
            res.status(axiosRes.status);
            if (axiosRes.headers['content-type'])
                res.setHeader('Content-Type', axiosRes.headers['content-type']);
            axiosRes.data.pipe(res);
            return;
        }
        res.status(axiosRes.status);
        if (axiosRes.headers['content-type'])
            res.setHeader('Content-Type', axiosRes.headers['content-type']);
        if (axiosRes.headers['content-length'])
            res.setHeader('Content-Length', axiosRes.headers['content-length']);
        if (axiosRes.headers['content-range'])
            res.setHeader('Content-Range', axiosRes.headers['content-range']);
        if (axiosRes.headers['accept-ranges'])
            res.setHeader('Accept-Ranges', axiosRes.headers['accept-ranges']);
        if (axiosRes.headers['content-disposition'])
            res.setHeader('Content-Disposition', axiosRes.headers['content-disposition']);
        axiosRes.data.pipe(res);
    }
    async getBuffer(fileId, download) {
        const axiosRes = await (0, rxjs_1.lastValueFrom)(this.http.get(`/files/${fileId}/stream`, {
            headers: { 'x-api-key': this.apiKey },
            responseType: 'arraybuffer',
            params: download ? { download } : undefined,
            maxContentLength: Infinity,
            maxBodyLength: Infinity,
            validateStatus: () => true,
        }));
        if (axiosRes.status >= 400) {
            throw new Error(`Storage getBuffer failed (${axiosRes.status}): ${Buffer.isBuffer(axiosRes.data) ? '<binary>' : JSON.stringify(axiosRes.data)}`);
        }
        const data = axiosRes.data;
        return Buffer.isBuffer(data) ? data : Buffer.from(data);
    }
    async downloadBuffer(fileId, download) {
        return this.getBuffer(fileId, download);
    }
    async getFileBuffer(fileId, download) {
        return this.getBuffer(fileId, download);
    }
};
exports.StorageClientService = StorageClientService;
exports.StorageClientService = StorageClientService = StorageClientService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService])
], StorageClientService);
//# sourceMappingURL=storage-client.service.js.map