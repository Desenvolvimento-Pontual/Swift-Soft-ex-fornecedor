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
exports.DepartmentsController = void 0;
const common_1 = require("@nestjs/common");
const departments_service_1 = require("./departments.service");
const departments_schema_1 = require("./departments.schema");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
let DepartmentsController = class DepartmentsController {
    constructor(departmentsService) {
        this.departmentsService = departmentsService;
    }
    create(body, requesterId) {
        return this.departmentsService.create(body, requesterId);
    }
    findAll(query, requesterId) {
        return this.departmentsService.list(query, requesterId);
    }
    findOne(id, requesterId) {
        return this.departmentsService.findOne(id, requesterId);
    }
    update(id, body, requesterId) {
        return this.departmentsService.update(id, body, requesterId);
    }
    remove(id, requesterId) {
        return this.departmentsService.remove(id, requesterId);
    }
    addRole(id, roleId, requesterId) {
        return this.departmentsService.addRole(id, roleId, requesterId);
    }
    removeRole(id, roleId, requesterId) {
        return this.departmentsService.removeRole(id, roleId, requesterId);
    }
    listRoles(id, requesterId) {
        return this.departmentsService.listRoles(id, requesterId);
    }
};
exports.DepartmentsController = DepartmentsController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('departments.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [departments_schema_1.CreateDepartmentDto, String]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('departments.read'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [departments_schema_1.DeptPaginationDto, String]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)('departments.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('departments.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, departments_schema_1.UpdateDepartmentDto, String]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('departments.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/roles/:roleId'),
    (0, rule_decorator_1.Authz)('departments.roles.create'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('roleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "addRole", null);
__decorate([
    (0, common_1.Delete)(':id/roles/:roleId'),
    (0, rule_decorator_1.Authz)('departments.roles.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('roleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "removeRole", null);
__decorate([
    (0, common_1.Get)(':id/roles'),
    (0, rule_decorator_1.Authz)('departments.roles.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "listRoles", null);
exports.DepartmentsController = DepartmentsController = __decorate([
    (0, common_1.Controller)('departments'),
    __metadata("design:paramtypes", [departments_service_1.DepartmentsService])
], DepartmentsController);
//# sourceMappingURL=departments.controller.js.map