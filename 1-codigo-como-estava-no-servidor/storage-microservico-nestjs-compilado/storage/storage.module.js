"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const tokens_1 = require("../common/tokens");
const local_driver_1 = require("./drivers/local.driver");
const s3_driver_1 = require("./drivers/s3.driver");
const storage_service_1 = require("./storage.service");
let StorageModule = class StorageModule {
};
exports.StorageModule = StorageModule;
exports.StorageModule = StorageModule = __decorate([
    (0, common_1.Module)({
        providers: [
            {
                provide: tokens_1.STORAGE_DRIVER_TOKEN,
                inject: [config_1.ConfigService],
                useFactory: (cfg) => {
                    const driver = (cfg.get('STORAGE_DRIVER') || 'local').toLowerCase();
                    if (driver === 's3') {
                        const region = cfg.get('S3_REGION');
                        const bucket = cfg.get('S3_BUCKET');
                        if (!region || !bucket) {
                            throw new Error('S3_REGION e S3_BUCKET são obrigatórios quando STORAGE_DRIVER=s3');
                        }
                        return new s3_driver_1.S3StorageDriver({
                            region,
                            bucket,
                            endpoint: cfg.get('S3_ENDPOINT') || undefined,
                            forcePathStyle: cfg.get('S3_FORCE_PATH_STYLE') === 'true' || cfg.get('S3_FORCE_PATH_STYLE') === true,
                        });
                    }
                    const root = cfg.get('STORAGE_LOCAL_ROOT') || './uploads';
                    return new local_driver_1.LocalStorageDriver(root);
                },
            },
            storage_service_1.StorageService,
        ],
        exports: [storage_service_1.StorageService, tokens_1.STORAGE_DRIVER_TOKEN],
    })
], StorageModule);
//# sourceMappingURL=storage.module.js.map