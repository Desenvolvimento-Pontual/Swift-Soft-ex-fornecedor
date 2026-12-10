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
exports.NegotiationMarketIndicatorsSnapshot = void 0;
const typeorm_1 = require("typeorm");
let NegotiationMarketIndicatorsSnapshot = class NegotiationMarketIndicatorsSnapshot {
};
exports.NegotiationMarketIndicatorsSnapshot = NegotiationMarketIndicatorsSnapshot;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], NegotiationMarketIndicatorsSnapshot.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'negotiation_id', type: 'uuid' }),
    __metadata("design:type", String)
], NegotiationMarketIndicatorsSnapshot.prototype, "negotiationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'snapshot_kind', type: 'text' }),
    __metadata("design:type", String)
], NegotiationMarketIndicatorsSnapshot.prototype, "snapshotKind", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_key', type: 'text' }),
    __metadata("design:type", String)
], NegotiationMarketIndicatorsSnapshot.prototype, "assetKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'value', type: 'numeric', nullable: true }),
    __metadata("design:type", Number)
], NegotiationMarketIndicatorsSnapshot.prototype, "value", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'value_text', type: 'text', nullable: true }),
    __metadata("design:type", String)
], NegotiationMarketIndicatorsSnapshot.prototype, "valueText", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'market_scraped_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], NegotiationMarketIndicatorsSnapshot.prototype, "marketScrapedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], NegotiationMarketIndicatorsSnapshot.prototype, "createdAt", void 0);
exports.NegotiationMarketIndicatorsSnapshot = NegotiationMarketIndicatorsSnapshot = __decorate([
    (0, typeorm_1.Entity)({ name: 'negotiation_market_indicators_snapshot' }),
    (0, typeorm_1.Index)(['negotiationId', 'snapshotKind', 'assetKey'], { unique: true })
], NegotiationMarketIndicatorsSnapshot);
//# sourceMappingURL=negotiation-market-indicators-snapshot.entity.js.map