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
exports.Rule = void 0;
const typeorm_1 = require("typeorm");
const role_rule_entity_1 = require("../roles/role-rule.entity");
const user_rule_entity_1 = require("../users/user-rule.entity");
let Rule = class Rule {
};
exports.Rule = Rule;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'id' }),
    __metadata("design:type", String)
], Rule.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', type: 'text', unique: true }),
    __metadata("design:type", String)
], Rule.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'description', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Rule.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Rule.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], Rule.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Rule.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => role_rule_entity_1.RoleRule, (roleRule) => roleRule.rule),
    __metadata("design:type", Array)
], Rule.prototype, "roles", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_rule_entity_1.UserRule, (ur) => ur.rule),
    __metadata("design:type", Array)
], Rule.prototype, "userRules", void 0);
exports.Rule = Rule = __decorate([
    (0, typeorm_1.Entity)({ name: 'rule' })
], Rule);
//# sourceMappingURL=rule.entity.js.map