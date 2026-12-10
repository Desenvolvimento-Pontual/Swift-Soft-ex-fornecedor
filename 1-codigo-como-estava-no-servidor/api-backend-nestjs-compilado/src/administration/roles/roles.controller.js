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
exports.RolesController = void 0;
const common_1 = require("@nestjs/common");
const roles_service_1 = require("./roles.service");
const roles_schema_1 = require("./roles.schema");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
let RolesController = class RolesController {
    constructor(rolesService) {
        this.rolesService = rolesService;
    }
    create(body, requesterId) {
        return this.rolesService.create(body, requesterId);
    }
    findAll(query, requesterId) {
        return this.rolesService.list(query, requesterId);
    }
    findOne(id, requesterId) {
        return this.rolesService.findOne(id, requesterId);
    }
    update(id, body, requesterId) {
        return this.rolesService.update(id, body, requesterId);
    }
    remove(id, requesterId) {
        return this.rolesService.remove(id, requesterId);
    }
    listUsers(id, requesterId) {
        return this.rolesService.listUsers(id, requesterId);
    }
    listRoleRules(id, requesterId) {
        return this.rolesService.listRoleRules(id, requesterId);
    }
    addRuleToRole(roleId, ruleId, requesterId) {
        return this.rolesService.addRuleToRole(roleId, ruleId, requesterId);
    }
    removeRuleFromRole(roleId, ruleId, requesterId) {
        return this.rolesService.removeRuleFromRole(roleId, ruleId, requesterId);
    }
    listDepartments(id, requesterId) {
        return this.rolesService.listDepartments(id, requesterId);
    }
    addDepartment(roleId, departmentId, requesterId) {
        return this.rolesService.addDepartment(roleId, departmentId, requesterId);
    }
    removeDepartment(roleId, departmentId, requesterId) {
        return this.rolesService.removeDepartment(roleId, departmentId, requesterId);
    }
};
exports.RolesController = RolesController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)('roles.create'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [roles_schema_1.CreateRoleDto, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('roles.read'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [roles_schema_1.RolePaginationDto, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)('roles.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)('roles.update'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, roles_schema_1.UpdateRoleDto, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('roles.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(':id/users'),
    (0, rule_decorator_1.Authz)('roles.users.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "listUsers", null);
__decorate([
    (0, common_1.Get)(':id/rules'),
    (0, rule_decorator_1.Authz)('roles.rules.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "listRoleRules", null);
__decorate([
    (0, common_1.Post)(':id/rules/:ruleId'),
    (0, rule_decorator_1.Authz)('roles.rules.create'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('ruleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "addRuleToRole", null);
__decorate([
    (0, common_1.Delete)(':id/rules/:ruleId'),
    (0, rule_decorator_1.Authz)('roles.rules.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('ruleId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "removeRuleFromRole", null);
__decorate([
    (0, common_1.Get)(':id/departments'),
    (0, rule_decorator_1.Authz)('roles.departments.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "listDepartments", null);
__decorate([
    (0, common_1.Post)(':id/departments/:departmentId'),
    (0, rule_decorator_1.Authz)('roles.departments.create'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('departmentId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "addDepartment", null);
__decorate([
    (0, common_1.Delete)(':id/departments/:departmentId'),
    (0, rule_decorator_1.Authz)('roles.departments.delete'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Param)('departmentId', new common_1.ParseUUIDPipe())),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], RolesController.prototype, "removeDepartment", null);
exports.RolesController = RolesController = __decorate([
    (0, common_1.Controller)('roles'),
    __metadata("design:paramtypes", [roles_service_1.RolesService])
], RolesController);
//# sourceMappingURL=roles.controller.js.map