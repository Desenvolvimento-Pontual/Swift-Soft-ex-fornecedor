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
exports.SensitiveField = void 0;
const typeorm_1 = require("typeorm");
let SensitiveField = class SensitiveField {
};
exports.SensitiveField = SensitiveField;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], SensitiveField.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'entity', type: 'text' }),
    __metadata("design:type", String)
], SensitiveField.prototype, "entity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'field', type: 'text' }),
    __metadata("design:type", String)
], SensitiveField.prototype, "field", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'module_name', type: 'text', nullable: true }),
    __metadata("design:type", String)
], SensitiveField.prototype, "moduleName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'label', type: 'text', nullable: true }),
    __metadata("design:type", String)
], SensitiveField.prototype, "label", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], SensitiveField.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'read_rule', type: 'text', nullable: true }),
    __metadata("design:type", String)
], SensitiveField.prototype, "readRule", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'write_rule', type: 'text', nullable: true }),
    __metadata("design:type", String)
], SensitiveField.prototype, "writeRule", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], SensitiveField.prototype, "active", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'company_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], SensitiveField.prototype, "companyId", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], SensitiveField.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], SensitiveField.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], SensitiveField.prototype, "deletedAt", void 0);
exports.SensitiveField = SensitiveField = __decorate([
    (0, typeorm_1.Entity)({ name: 'sensitive_field' }),
    (0, typeorm_1.Index)(['entity', 'companyId'])
], SensitiveField);
//# sourceMappingURL=sensitive-field.entity.js.map