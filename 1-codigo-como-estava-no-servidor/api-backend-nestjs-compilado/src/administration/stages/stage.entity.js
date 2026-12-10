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
exports.Stage = void 0;
const typeorm_1 = require("typeorm");
const funnels_entity_1 = require("../funnels/funnels.entity");
let Stage = class Stage {
};
exports.Stage = Stage;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Stage.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'funnel_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Stage.prototype, "funnelId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text' }),
    __metadata("design:type", String)
], Stage.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Stage.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'color', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Stage.prototype, "color", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Stage.prototype, "order", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => funnels_entity_1.Funnel, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'funnel_id', referencedColumnName: 'id' }),
    __metadata("design:type", funnels_entity_1.Funnel)
], Stage.prototype, "funnel", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Stage.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Stage.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Stage.prototype, "deletedAt", void 0);
exports.Stage = Stage = __decorate([
    (0, typeorm_1.Entity)({ name: 'stages' })
], Stage);
//# sourceMappingURL=stage.entity.js.map