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
exports.FleetTruckDocuments = exports.TruckDocumentStatus = void 0;
const typeorm_1 = require("typeorm");
const fleet_truck_entity_1 = require("../../entities/fleet_truck.entity");
var TruckDocumentStatus;
(function (TruckDocumentStatus) {
    TruckDocumentStatus["VALID"] = "valid";
    TruckDocumentStatus["EXPIRED"] = "expired";
    TruckDocumentStatus["PENDING_REVIEW"] = "pending_review";
    TruckDocumentStatus["INVALID"] = "invalid";
})(TruckDocumentStatus || (exports.TruckDocumentStatus = TruckDocumentStatus = {}));
let FleetTruckDocuments = class FleetTruckDocuments {
};
exports.FleetTruckDocuments = FleetTruckDocuments;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'truck_id', type: 'uuid' }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "truckId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_number', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "documentNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'issue_date', type: 'date', default: () => 'CURRENT_DATE' }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "issueDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expiration_date', type: 'date', nullable: true }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "expirationDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'file_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "fileUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'status',
        type: 'text',
        nullable: true,
        default: null,
    }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status_reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "statusReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], FleetTruckDocuments.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetTruckDocuments.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], FleetTruckDocuments.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], FleetTruckDocuments.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => fleet_truck_entity_1.FleetTruck, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'truck_id', referencedColumnName: 'id' }),
    __metadata("design:type", fleet_truck_entity_1.FleetTruck)
], FleetTruckDocuments.prototype, "truck", void 0);
exports.FleetTruckDocuments = FleetTruckDocuments = __decorate([
    (0, typeorm_1.Entity)({ name: 'fleet_truck_document' }),
    (0, typeorm_1.Check)('chk_fleet_truck_document_status', `"status" IN ('valid', 'expired', 'pending_review', 'invalid')`),
    (0, typeorm_1.Check)('chk_truck_document_status_reason_required', `"status" NOT IN ('pending_review', 'invalid') OR ("status_reason" IS NOT NULL AND btrim("status_reason") <> '')`),
    (0, typeorm_1.Index)('uq_fleet_truck_document_truck_active', ['truckId'], {
        unique: true,
        where: `"deleted_at" IS NULL`,
    })
], FleetTruckDocuments);
//# sourceMappingURL=fleet-truck-documents.entity.js.map