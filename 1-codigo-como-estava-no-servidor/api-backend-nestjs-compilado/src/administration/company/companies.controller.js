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
exports.CompaniesController = void 0;
const common_1 = require("@nestjs/common");
const companies_service_1 = require("./companies.service");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
const companies_schema_1 = require("./companies.schema");
let CompaniesController = class CompaniesController {
    constructor(companies) {
        this.companies = companies;
    }
    getMine(requesterId) {
        return this.companies.getMyCompany(requesterId);
    }
    updateMine(body, requesterId) {
        return this.companies.updateMyCompany(requesterId, body);
    }
};
exports.CompaniesController = CompaniesController;
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('company.read'),
    __param(0, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CompaniesController.prototype, "getMine", null);
__decorate([
    (0, common_1.Patch)(),
    (0, rule_decorator_1.Authz)('company.update'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [companies_schema_1.UpdateCompanyDto, String]),
    __metadata("design:returntype", void 0)
], CompaniesController.prototype, "updateMine", null);
exports.CompaniesController = CompaniesController = __decorate([
    (0, common_1.Controller)('company'),
    __metadata("design:paramtypes", [companies_service_1.CompaniesService])
], CompaniesController);
//# sourceMappingURL=companies.controller.js.map