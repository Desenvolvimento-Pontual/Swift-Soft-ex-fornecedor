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
var BlockCleanupJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlockCleanupJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const account_block_service_1 = require("../account-block.service");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const account_block_entity_1 = require("../account-block.entity");
const account_block_log_entity_1 = require("../account-block-log.entity");
let BlockCleanupJob = BlockCleanupJob_1 = class BlockCleanupJob {
    constructor(accountBlockRepo, accountBlockLogRepo, blocks) {
        this.accountBlockRepo = accountBlockRepo;
        this.accountBlockLogRepo = accountBlockLogRepo;
        this.blocks = blocks;
        this.logger = new common_1.Logger(BlockCleanupJob_1.name);
    }
    async expireBlocks() {
        try {
            const now = new Date();
            const rows = await this.accountBlockRepo.find({
                where: { status: 'active', until: (0, typeorm_2.LessThan)(now) },
                select: { id: true, userId: true, email: true },
            });
            if (!rows.length)
                return;
            for (const r of rows) {
                await this.accountBlockRepo.update({ id: r.id }, { status: 'expired', unblockedAt: now });
                await this.accountBlockLogRepo.save(this.accountBlockLogRepo.create({
                    action: 'expire',
                    userId: r.userId,
                    email: r.email,
                    emailHash: null,
                }));
            }
            this.logger.log(`Expired ${rows.length} account blocks`);
        }
        catch (e) {
            this.logger.error('Failed to expire account blocks', e);
        }
    }
};
exports.BlockCleanupJob = BlockCleanupJob;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_10_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BlockCleanupJob.prototype, "expireBlocks", null);
exports.BlockCleanupJob = BlockCleanupJob = BlockCleanupJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(account_block_entity_1.AccountBlock)),
    __param(1, (0, typeorm_1.InjectRepository)(account_block_log_entity_1.AccountBlockLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        account_block_service_1.AccountBlockService])
], BlockCleanupJob);
//# sourceMappingURL=block-cleanup.job.js.map