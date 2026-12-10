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
exports.StorageMovementDocument = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../../administration/company/company.entity");
const storage_movement_entity_1 = require("./storage-movement.entity");
let StorageMovementDocument = class StorageMovementDocument {
};
exports.StorageMovementDocument = StorageMovementDocument;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'movement_id', type: 'uuid' }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "movementId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_type', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "documentType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_reference_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "documentReferenceId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_url', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "documentUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_number', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "documentNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'issue_date', type: 'date', nullable: true }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "issueDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], StorageMovementDocument.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageMovementDocument.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StorageMovementDocument.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], StorageMovementDocument.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, { onDelete: 'RESTRICT' }),
    (0, typeorm_1.JoinColumn)({ name: 'company_id', referencedColumnName: 'id' }),
    __metadata("design:type", company_entity_1.Company)
], StorageMovementDocument.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => storage_movement_entity_1.StorageMovement, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'movement_id', referencedColumnName: 'id' }),
    __metadata("design:type", storage_movement_entity_1.StorageMovement)
], StorageMovementDocument.prototype, "movement", void 0);
exports.StorageMovementDocument = StorageMovementDocument = __decorate([
    (0, typeorm_1.Entity)({ name: 'storage_movement_document' })
], StorageMovementDocument);
//# sourceMappingURL=storage-movement-document.entity.js.map