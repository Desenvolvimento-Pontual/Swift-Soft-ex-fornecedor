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
var InvestingCurrentPersistJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestingCurrentPersistJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const redis_service_1 = require("../../_common/redis/redis.service");
const investing_asset_current_entity_1 = require("../investing-asset-current.entity");
let InvestingCurrentPersistJob = InvestingCurrentPersistJob_1 = class InvestingCurrentPersistJob {
    constructor(redis, repo) {
        this.redis = redis;
        this.repo = repo;
        this.logger = new common_1.Logger(InvestingCurrentPersistJob_1.name);
        this.redisCurrentKey = 'investing:current:v1';
    }
    truncateToHour(d) {
        const copy = new Date(d);
        copy.setMinutes(0, 0, 0);
        return copy;
    }
    async persistHourly() {
        let raw = null;
        try {
            raw = await this.redis.get(this.redisCurrentKey);
        }
        catch (err) {
            this.logger.warn(`Falha ao ler snapshot atual do Redis: ${err?.message ?? err}`);
            return;
        }
        if (!raw)
            return;
        let snapshot = null;
        try {
            snapshot = JSON.parse(raw);
        }
        catch {
            return;
        }
        const assets = Array.isArray(snapshot?.assets) ? snapshot.assets : [];
        if (!assets.length)
            return;
        const recordedAt = this.truncateToHour(new Date());
        const rows = assets.map((a) => ({
            assetId: a.id,
            assetName: a.name,
            assetUrl: a.url,
            last: a.last ?? null,
            change: a.change ?? null,
            changePct: a.changePct ?? null,
            lastText: a.lastText ?? null,
            changeText: a.changeText ?? null,
            changePctText: a.changePctText ?? null,
            code: a.code ?? null,
            recordedAt,
        }));
        try {
            await this.repo
                .createQueryBuilder()
                .insert()
                .into(investing_asset_current_entity_1.InvestingAssetCurrent)
                .values(rows)
                .orIgnore()
                .execute();
        }
        catch (err) {
            this.logger.warn(`Falha ao persistir dados atuais no banco: ${err?.message ?? err}`);
        }
    }
};
exports.InvestingCurrentPersistJob = InvestingCurrentPersistJob;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], InvestingCurrentPersistJob.prototype, "persistHourly", null);
exports.InvestingCurrentPersistJob = InvestingCurrentPersistJob = InvestingCurrentPersistJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(investing_asset_current_entity_1.InvestingAssetCurrent)),
    __metadata("design:paramtypes", [redis_service_1.RedisService,
        typeorm_2.Repository])
], InvestingCurrentPersistJob);
//# sourceMappingURL=investing-current-persist.job.js.map