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
exports.UserRule = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const rule_entity_1 = require("../rules/rule.entity");
let UserRule = class UserRule {
};
exports.UserRule = UserRule;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], UserRule.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'uuid' }),
    __metadata("design:type", String)
], UserRule.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rule_id', type: 'uuid' }),
    __metadata("design:type", String)
], UserRule.prototype, "ruleId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'source', type: 'text', default: 'manual' }),
    __metadata("design:type", String)
], UserRule.prototype, "source", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expires_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], UserRule.prototype, "expiresAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'revoked_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], UserRule.prototype, "revokedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], UserRule.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], UserRule.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (u) => u.extraRules, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id', referencedColumnName: 'id' }),
    __metadata("design:type", user_entity_1.User)
], UserRule.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => rule_entity_1.Rule, (r) => r.userRules, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'rule_id', referencedColumnName: 'id' }),
    __metadata("design:type", rule_entity_1.Rule)
], UserRule.prototype, "rule", void 0);
exports.UserRule = UserRule = __decorate([
    (0, typeorm_1.Entity)({ name: 'user_rule' }),
    (0, typeorm_1.Index)(['userId', 'ruleId'], { unique: true })
], UserRule);
//# sourceMappingURL=user-rule.entity.js.map