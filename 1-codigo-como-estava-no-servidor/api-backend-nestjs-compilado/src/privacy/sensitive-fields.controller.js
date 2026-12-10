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
exports.SensitiveFieldsController = void 0;
const common_1 = require("@nestjs/common");
const sensitive_fields_service_1 = require("./sensitive-fields.service");
const rule_decorator_1 = require("../auth/decorators/rule.decorator");
const sensitive_fields_schema_1 = require("./sensitive-fields.schema");
const zod_validation_pipe_1 = require("../_common/pipes/zod-validation.pipe");
let SensitiveFieldsController = class SensitiveFieldsController {
    constructor(svc) {
        this.svc = svc;
    }
    create(body) {
        return this.svc.create(body);
    }
    async effectiveMap(q) {
        const data = await this.svc.getEffectiveMap(q.entity, q.companyId ?? null);
        return { data };
    }
    async activeMap(q) {
        const data = await this.svc.getActiveMap(q.entity, q.companyId ?? null);
        return { data };
    }
    getOne(id) {
        return this.svc.getOne(id);
    }
    list(q) {
        return this.svc.list(q);
    }
    update(id, body) {
        return this.svc.update(id, body);
    }
    remove(id) {
        return this.svc.remove(id);
    }
};
exports.SensitiveFieldsController = SensitiveFieldsController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('privacy.sensitive-fields.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [sensitive_fields_schema_1.CreateSensitiveFieldDto]),
    __metadata("design:returntype", void 0)
], SensitiveFieldsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('effective-map'),
    (0, rule_decorator_1.Authz)('privacy.sensitive-fields.read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SensitiveFieldsController.prototype, "effectiveMap", null);
__decorate([
    (0, common_1.Get)('active-map'),
    (0, rule_decorator_1.Authz)('privacy.sensitive-fields.read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SensitiveFieldsController.prototype, "activeMap", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)('privacy.sensitive-fields.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SensitiveFieldsController.prototype, "getOne", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('privacy.sensitive-fields.read'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [sensitive_fields_schema_1.SFPaginationDto]),
    __metadata("design:returntype", void 0)
], SensitiveFieldsController.prototype, "list", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('privacy.sensitive-fields.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, sensitive_fields_schema_1.UpdateSensitiveFieldDto]),
    __metadata("design:returntype", void 0)
], SensitiveFieldsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('privacy.sensitive-fields.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SensitiveFieldsController.prototype, "remove", null);
exports.SensitiveFieldsController = SensitiveFieldsController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('privacy/sensitive-fields'),
    __metadata("design:paramtypes", [sensitive_fields_service_1.SensitiveFieldsService])
], SensitiveFieldsController);
//# sourceMappingURL=sensitive-fields.controller.js.map