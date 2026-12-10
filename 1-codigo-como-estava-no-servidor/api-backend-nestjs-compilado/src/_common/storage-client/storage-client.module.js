"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageClientModule = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const storage_client_service_1 = require("./storage-client.service");
let StorageClientModule = class StorageClientModule {
};
exports.StorageClientModule = StorageClientModule;
exports.StorageClientModule = StorageClientModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule,
            axios_1.HttpModule.registerAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (cfg) => ({
                    baseURL: cfg.get('STORAGE_BASE_URL'),
                    timeout: 15000,
                }),
            }),
        ],
        providers: [storage_client_service_1.StorageClientService],
        exports: [storage_client_service_1.StorageClientService],
    })
], StorageClientModule);
//# sourceMappingURL=storage-client.module.js.map