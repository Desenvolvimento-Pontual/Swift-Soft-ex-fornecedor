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
exports.AccountBlock = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../administration/users/user.entity");
let AccountBlock = class AccountBlock {
};
exports.AccountBlock = AccountBlock;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], AccountBlock.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AccountBlock.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email', type: 'text', nullable: true }),
    __metadata("design:type", String)
], AccountBlock.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email_hash', type: 'text', nullable: true }),
    __metadata("design:type", String)
], AccountBlock.prototype, "emailHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], AccountBlock.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'blocked_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AccountBlock.prototype, "blockedById", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'blocked_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], AccountBlock.prototype, "blockedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'until', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], AccountBlock.prototype, "until", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'status', type: 'text', default: 'active' }),
    __metadata("design:type", String)
], AccountBlock.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'unblocked_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], AccountBlock.prototype, "unblockedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'unblocked_by_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], AccountBlock.prototype, "unblockedById", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'blocked_by_id', referencedColumnName: 'id' }),
    __metadata("design:type", user_entity_1.User)
], AccountBlock.prototype, "blockedBy", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id', referencedColumnName: 'id' }),
    __metadata("design:type", user_entity_1.User)
], AccountBlock.prototype, "user", void 0);
exports.AccountBlock = AccountBlock = __decorate([
    (0, typeorm_1.Entity)({ name: 'account_block' }),
    (0, typeorm_1.Index)(['status', 'until']),
    (0, typeorm_1.Index)(['emailHash']),
    (0, typeorm_1.Index)(['userId'])
], AccountBlock);
//# sourceMappingURL=account-block.entity.js.map