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
exports.InvestingAssetHistory = void 0;
const typeorm_1 = require("typeorm");
let InvestingAssetHistory = class InvestingAssetHistory {
};
exports.InvestingAssetHistory = InvestingAssetHistory;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], InvestingAssetHistory.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ name: 'asset_id', type: 'text' }),
    __metadata("design:type", String)
], InvestingAssetHistory.prototype, "assetId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_name', type: 'text' }),
    __metadata("design:type", String)
], InvestingAssetHistory.prototype, "assetName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_url', type: 'text' }),
    __metadata("design:type", String)
], InvestingAssetHistory.prototype, "assetUrl", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ name: 'date', type: 'date' }),
    __metadata("design:type", String)
], InvestingAssetHistory.prototype, "date", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetHistory.prototype, "last", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'open', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetHistory.prototype, "open", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'high', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetHistory.prototype, "high", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'low', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetHistory.prototype, "low", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'volume', type: 'bigint', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetHistory.prototype, "volume", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'change_pct', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetHistory.prototype, "changePct", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], InvestingAssetHistory.prototype, "createdAt", void 0);
exports.InvestingAssetHistory = InvestingAssetHistory = __decorate([
    (0, typeorm_1.Entity)({ name: 'investing_asset_history' })
], InvestingAssetHistory);
//# sourceMappingURL=investing-asset-history.entity.js.map