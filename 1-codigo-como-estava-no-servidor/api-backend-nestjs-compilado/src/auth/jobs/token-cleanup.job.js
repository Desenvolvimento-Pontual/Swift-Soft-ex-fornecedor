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
var TokenCleanupJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenCleanupJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const auth_service_1 = require("../auth.service");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const refresh_token_entity_1 = require("../refresh-token.entity");
let TokenCleanupJob = TokenCleanupJob_1 = class TokenCleanupJob {
    constructor(authService, refreshTokenRepo) {
        this.authService = authService;
        this.refreshTokenRepo = refreshTokenRepo;
        this.logger = new common_1.Logger(TokenCleanupJob_1.name);
    }
    async handleTokenCleanup() {
        try {
            const expiredCount = await this.authService.cleanupExpiredTokens();
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const delRes = await this.refreshTokenRepo.delete({
                revoked: true,
                createdAt: (0, typeorm_2.LessThan)(thirtyDaysAgo),
            });
            const revokedCount = { count: delRes.affected ?? 0 };
            if (expiredCount > 0) {
                this.logger.log(`Cleaned up ${expiredCount} expired refresh tokens`);
            }
            if (revokedCount.count > 0) {
                this.logger.log(`Cleaned up ${revokedCount.count} old revoked refresh tokens (older than 30 days)`);
            }
            if (expiredCount > 0 || revokedCount.count > 0) {
                this.logger.log(`Token cleanup completed: ${expiredCount} expired + ${revokedCount.count} old revoked = ${expiredCount + revokedCount.count} total`);
            }
        }
        catch (error) {
            this.logger.error('Failed to cleanup tokens', error.stack);
        }
    }
};
exports.TokenCleanupJob = TokenCleanupJob;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TokenCleanupJob.prototype, "handleTokenCleanup", null);
exports.TokenCleanupJob = TokenCleanupJob = TokenCleanupJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        typeorm_2.Repository])
], TokenCleanupJob);
//# sourceMappingURL=token-cleanup.job.js.map