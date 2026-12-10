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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiUsageController = void 0;
const common_1 = require("@nestjs/common");
const rule_decorator_1 = require("../auth/decorators/rule.decorator");
const ai_usage_service_1 = require("./ai-usage.service");
const ai_usage_schema_1 = require("./ai-usage.schema");
let AiUsageController = class AiUsageController {
    constructor(usage) {
        this.usage = usage;
    }
    findAll(dto) {
        return this.usage.findAll(dto);
    }
    summary(dto) {
        return this.usage.summary(dto);
    }
};
exports.AiUsageController = AiUsageController;
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('ai.usage.read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ai_usage_schema_1.ListAiUsageQueryDto]),
    __metadata("design:returntype", void 0)
], AiUsageController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('summary'),
    (0, rule_decorator_1.Authz)('ai.usage.read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ai_usage_schema_1.SummaryAiUsageQueryDto]),
    __metadata("design:returntype", void 0)
], AiUsageController.prototype, "summary", null);
exports.AiUsageController = AiUsageController = __decorate([
    (0, common_1.Controller)('ai/usage'),
    __metadata("design:paramtypes", [ai_usage_service_1.AiUsageService])
], AiUsageController);
//# sourceMappingURL=ai-usage.controller.js.map