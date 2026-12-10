"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RULES_META = void 0;
exports.Rule = Rule;
exports.Authz = Authz;
const common_1 = require("@nestjs/common");
const rules_guard_1 = require("../guards/rules.guard");
const jwt_auth_guard_1 = require("../guards/jwt-auth.guard");
exports.RULES_META = 'required_rules';
function Rule(rules, match = 'any') {
    const value = Array.isArray(rules) ? rules : [rules];
    return (0, common_1.applyDecorators)((0, common_1.SetMetadata)(exports.RULES_META, { rules: value, match }), (0, common_1.UseGuards)(rules_guard_1.RulesGuard));
}
function Authz(rules, match = 'any') {
    return (0, common_1.applyDecorators)((0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard), Rule(rules, match));
}
//# sourceMappingURL=rule.decorator.js.map