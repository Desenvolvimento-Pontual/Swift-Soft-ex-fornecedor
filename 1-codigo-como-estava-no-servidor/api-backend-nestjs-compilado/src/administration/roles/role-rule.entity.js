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
exports.RoleRule = void 0;
const typeorm_1 = require("typeorm");
const role_entity_1 = require("./role.entity");
const rule_entity_1 = require("../rules/rule.entity");
let RoleRule = class RoleRule {
};
exports.RoleRule = RoleRule;
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'role_id' }),
    __metadata("design:type", String)
], RoleRule.prototype, "roleId", void 0);
__decorate([
    (0, typeorm_1.PrimaryColumn)('uuid', { name: 'rule_id' }),
    __metadata("design:type", String)
], RoleRule.prototype, "ruleId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => role_entity_1.Role, (role) => role.rules),
    (0, typeorm_1.JoinColumn)({ name: 'role_id', referencedColumnName: 'id' }),
    __metadata("design:type", role_entity_1.Role)
], RoleRule.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => rule_entity_1.Rule, (rule) => rule.roles),
    (0, typeorm_1.JoinColumn)({ name: 'rule_id', referencedColumnName: 'id' }),
    __metadata("design:type", rule_entity_1.Rule)
], RoleRule.prototype, "rule", void 0);
exports.RoleRule = RoleRule = __decorate([
    (0, typeorm_1.Entity)({ name: 'role_rule' })
], RoleRule);
//# sourceMappingURL=role-rule.entity.js.map