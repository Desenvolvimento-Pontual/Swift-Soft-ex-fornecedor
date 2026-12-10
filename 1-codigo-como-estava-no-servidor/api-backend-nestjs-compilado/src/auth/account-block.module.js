"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountBlockModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_block_service_1 = require("./account-block.service");
const redis_module_1 = require("../_common/redis/redis.module");
const block_cleanup_job_1 = require("./jobs/block-cleanup.job");
const account_block_entity_1 = require("./account-block.entity");
const account_block_log_entity_1 = require("./account-block-log.entity");
let AccountBlockModule = class AccountBlockModule {
};
exports.AccountBlockModule = AccountBlockModule;
exports.AccountBlockModule = AccountBlockModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([account_block_entity_1.AccountBlock, account_block_log_entity_1.AccountBlockLog]),
            redis_module_1.RedisModule,
        ],
        providers: [account_block_service_1.AccountBlockService, block_cleanup_job_1.BlockCleanupJob],
        exports: [account_block_service_1.AccountBlockService],
    })
], AccountBlockModule);
//# sourceMappingURL=account-block.module.js.map