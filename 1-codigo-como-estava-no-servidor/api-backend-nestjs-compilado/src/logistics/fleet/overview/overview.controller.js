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
exports.FleetOverviewController = void 0;
const common_1 = require("@nestjs/common");
const rule_decorator_1 = require("../../../auth/decorators/rule.decorator");
const user_decorator_1 = require("../../../_common/decorators/user.decorator");
const zod_validation_pipe_1 = require("../../../_common/pipes/zod-validation.pipe");
const overview_schema_1 = require("./overview.schema");
const overview_service_1 = require("./overview.service");
let FleetOverviewController = class FleetOverviewController {
    constructor(service) {
        this.service = service;
    }
    listAll(query, requesterId) {
        return this.service.listAll(query, requesterId);
    }
};
exports.FleetOverviewController = FleetOverviewController;
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('fleet.logistics.read'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [overview_schema_1.FleetOverviewQueryDto, String]),
    __metadata("design:returntype", void 0)
], FleetOverviewController.prototype, "listAll", null);
exports.FleetOverviewController = FleetOverviewController = __decorate([
    (0, common_1.UsePipes)(zod_validation_pipe_1.ZodValidationPipe),
    (0, common_1.Controller)('fleet/overview'),
    __metadata("design:paramtypes", [overview_service_1.FleetOverviewService])
], FleetOverviewController);
//# sourceMappingURL=overview.controller.js.map