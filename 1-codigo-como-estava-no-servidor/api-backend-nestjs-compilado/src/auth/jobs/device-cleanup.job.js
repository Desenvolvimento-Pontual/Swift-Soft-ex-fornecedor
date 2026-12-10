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
var DeviceCleanupJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceCleanupJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const trusted_device_entity_1 = require("../trusted-device.entity");
let DeviceCleanupJob = DeviceCleanupJob_1 = class DeviceCleanupJob {
    constructor(trustedDeviceRepo) {
        this.trustedDeviceRepo = trustedDeviceRepo;
        this.logger = new common_1.Logger(DeviceCleanupJob_1.name);
    }
    async cleanupOldDevices() {
        try {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - 90);
            const result = await this.trustedDeviceRepo.update({ lastSeen: (0, typeorm_2.LessThan)(cutoffDate), deletedAt: (0, typeorm_2.IsNull)() }, { deletedAt: new Date() });
            if (result.affected && result.affected > 0) {
                this.logger.log(`Soft-deleted ${result.affected} old trusted devices (not used since ${cutoffDate.toISOString()})`);
            }
        }
        catch (error) {
            this.logger.error('Failed to cleanup old devices', error);
        }
    }
};
exports.DeviceCleanupJob = DeviceCleanupJob;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_MIDNIGHT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DeviceCleanupJob.prototype, "cleanupOldDevices", null);
exports.DeviceCleanupJob = DeviceCleanupJob = DeviceCleanupJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(trusted_device_entity_1.TrustedDevice)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], DeviceCleanupJob);
//# sourceMappingURL=device-cleanup.job.js.map