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
exports.InvestingAssetCurrent = void 0;
const typeorm_1 = require("typeorm");
let InvestingAssetCurrent = class InvestingAssetCurrent {
};
exports.InvestingAssetCurrent = InvestingAssetCurrent;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], InvestingAssetCurrent.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ name: 'asset_id', type: 'text' }),
    __metadata("design:type", String)
], InvestingAssetCurrent.prototype, "assetId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_name', type: 'text' }),
    __metadata("design:type", String)
], InvestingAssetCurrent.prototype, "assetName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_url', type: 'text' }),
    __metadata("design:type", String)
], InvestingAssetCurrent.prototype, "assetUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetCurrent.prototype, "last", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'change', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetCurrent.prototype, "change", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'change_pct', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], InvestingAssetCurrent.prototype, "changePct", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_text', type: 'text', nullable: true }),
    __metadata("design:type", String)
], InvestingAssetCurrent.prototype, "lastText", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'change_text', type: 'text', nullable: true }),
    __metadata("design:type", String)
], InvestingAssetCurrent.prototype, "changeText", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'change_pct_text', type: 'text', nullable: true }),
    __metadata("design:type", String)
], InvestingAssetCurrent.prototype, "changePctText", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'code', type: 'text', nullable: true }),
    __metadata("design:type", String)
], InvestingAssetCurrent.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Index)(),
    (0, typeorm_1.Column)({ name: 'recorded_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], InvestingAssetCurrent.prototype, "recordedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], InvestingAssetCurrent.prototype, "createdAt", void 0);
exports.InvestingAssetCurrent = InvestingAssetCurrent = __decorate([
    (0, typeorm_1.Entity)({ name: 'investing_asset_current' }),
    (0, typeorm_1.Index)(['assetId', 'recordedAt'], { unique: true })
], InvestingAssetCurrent);
//# sourceMappingURL=investing-asset-current.entity.js.map