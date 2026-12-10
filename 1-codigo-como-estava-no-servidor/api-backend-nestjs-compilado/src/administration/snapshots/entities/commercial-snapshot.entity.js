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
exports.CommercialSnapshot = exports.SnapshotTrigger = void 0;
const typeorm_1 = require("typeorm");
const customer_entity_1 = require("../../customers/entities/customer.entity");
const negotiation_entity_1 = require("../../negotiations/negotiation.entity");
const user_entity_1 = require("../../users/user.entity");
var SnapshotTrigger;
(function (SnapshotTrigger) {
    SnapshotTrigger["NEGOTIATION_STAGE_CHANGE"] = "NEGOTIATION_STAGE_CHANGE";
    SnapshotTrigger["ALERT_GENERATED"] = "ALERT_GENERATED";
    SnapshotTrigger["MANUAL"] = "MANUAL";
})(SnapshotTrigger || (exports.SnapshotTrigger = SnapshotTrigger = {}));
let CommercialSnapshot = class CommercialSnapshot {
};
exports.CommercialSnapshot = CommercialSnapshot;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], CommercialSnapshot.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'trigger',
        type: 'enum',
        enum: SnapshotTrigger,
    }),
    __metadata("design:type", String)
], CommercialSnapshot.prototype, "trigger", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => negotiation_entity_1.Negotiation, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'negotiation_id', referencedColumnName: 'id' }),
    __metadata("design:type", negotiation_entity_1.Negotiation)
], CommercialSnapshot.prototype, "negotiation", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_entity_1.Customer, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", customer_entity_1.Customer)
], CommercialSnapshot.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'generated_by_id', referencedColumnName: 'id' }),
    __metadata("design:type", user_entity_1.User)
], CommercialSnapshot.prototype, "generatedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'negotiation_stage', type: 'varchar', nullable: true }),
    __metadata("design:type", String)
], CommercialSnapshot.prototype, "negotiationStage", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'negotiation_value',
        type: 'numeric',
        precision: 15,
        scale: 2,
        nullable: true,
    }),
    __metadata("design:type", Number)
], CommercialSnapshot.prototype, "negotiationValue", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'avg_volume_last_ninety_days',
        type: 'numeric',
        precision: 15,
        scale: 2,
        nullable: true,
    }),
    __metadata("design:type", Number)
], CommercialSnapshot.prototype, "avgVolumeLastNinetyDays", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'days_since_last_purchase', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], CommercialSnapshot.prototype, "daysSinceLastPurchase", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'days_since_last_contact', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], CommercialSnapshot.prototype, "daysSinceLastContact", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'open_tasks_count', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], CommercialSnapshot.prototype, "openTasksCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'metadata', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], CommercialSnapshot.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], CommercialSnapshot.prototype, "createdAt", void 0);
exports.CommercialSnapshot = CommercialSnapshot = __decorate([
    (0, typeorm_1.Entity)({ name: 'crm_snapshots' })
], CommercialSnapshot);
//# sourceMappingURL=commercial-snapshot.entity.js.map