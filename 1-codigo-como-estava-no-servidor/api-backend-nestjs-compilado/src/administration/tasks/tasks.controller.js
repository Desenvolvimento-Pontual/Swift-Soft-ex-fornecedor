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
exports.TasksController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
const checkin_task_dto_1 = require("./dtos/checkin-task.dto");
const create_task_dto_1 = require("./dtos/create-task.dto");
const update_task_dto_1 = require("./dtos/update-task.dto");
const commercial_alerts_job_1 = require("./jobs/commercial-alerts.job");
const commercial_metrics_refresh_job_1 = require("./jobs/commercial-metrics-refresh.job");
const tasks_service_1 = require("./tasks.service");
let TasksController = class TasksController {
    constructor(tasksService, commercialAlertsJob, commercialMetricsRefreshJob) {
        this.tasksService = tasksService;
        this.commercialAlertsJob = commercialAlertsJob;
        this.commercialMetricsRefreshJob = commercialMetricsRefreshJob;
    }
    create(createTaskDto, userId) {
        return this.tasksService.create(createTaskDto, { id: userId });
    }
    findAll(query) {
        return this.tasksService.findAll(query);
    }
    findOne(id) {
        return this.tasksService.findOne(id);
    }
    update(id, updateTaskDto, userId) {
        return this.tasksService.update(id, updateTaskDto, { id: userId });
    }
    remove(id) {
        return this.tasksService.remove(id);
    }
    async runCommercialAlerts() {
        await this.commercialAlertsJob.run();
        return {
            message: 'Alertas comerciais executados com sucesso.',
            timestamp: new Date().toISOString(),
        };
    }
    async refreshCommercialMetrics() {
        const result = await this.commercialMetricsRefreshJob.run();
        return {
            message: 'Metricas comerciais atualizadas com sucesso.',
            data: result,
            timestamp: new Date().toISOString(),
        };
    }
    checkIn(id, body, userId) {
        return this.tasksService.checkIn(id, body, { id: userId });
    }
    uploadCheckInPhoto(checkinId, photo, userId) {
        return this.tasksService.uploadCheckInPhoto(checkinId, photo, {
            id: userId,
        });
    }
};
exports.TasksController = TasksController;
__decorate([
    (0, common_1.Post)(),
    (0, rule_decorator_1.Authz)(['tasks.create', 'crm.manager']),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_task_dto_1.CreateTaskDto, String]),
    __metadata("design:returntype", void 0)
], TasksController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)(['tasks.findAll', 'crm.manager']),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TasksController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, rule_decorator_1.Authz)(['tasks.findOne', 'crm.manager']),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TasksController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, rule_decorator_1.Authz)(['tasks.update', 'crm.manager']),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_task_dto_1.UpdateTaskDto, String]),
    __metadata("design:returntype", void 0)
], TasksController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)(['tasks.delete', 'crm.manager']),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TasksController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)('commercial-alerts/run'),
    (0, rule_decorator_1.Authz)(['tasks.alerts.run', 'crm.manager']),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "runCommercialAlerts", null);
__decorate([
    (0, common_1.Post)('commercial-metrics/refresh'),
    (0, rule_decorator_1.Authz)(['tasks.alerts.run', 'crm.manager']),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksController.prototype, "refreshCommercialMetrics", null);
__decorate([
    (0, common_1.Post)(':id/checkin'),
    (0, rule_decorator_1.Authz)(['tasks.checkin', 'crm.manager']),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, checkin_task_dto_1.CheckInTaskDto, String]),
    __metadata("design:returntype", void 0)
], TasksController.prototype, "checkIn", null);
__decorate([
    (0, common_1.Post)('checkin/:checkinId/photo'),
    (0, rule_decorator_1.Authz)(['tasks.checkin', 'crm.manager']),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('photo')),
    __param(0, (0, common_1.Param)('checkinId')),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], TasksController.prototype, "uploadCheckInPhoto", null);
exports.TasksController = TasksController = __decorate([
    (0, common_1.Controller)('tasks'),
    __metadata("design:paramtypes", [tasks_service_1.TasksService,
        commercial_alerts_job_1.CommercialAlertsJob,
        commercial_metrics_refresh_job_1.CommercialMetricsRefreshJob])
], TasksController);
//# sourceMappingURL=tasks.controller.js.map