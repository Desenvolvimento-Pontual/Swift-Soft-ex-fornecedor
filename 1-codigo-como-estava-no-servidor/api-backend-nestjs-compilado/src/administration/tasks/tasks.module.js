"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const tasks_controller_1 = require("./tasks.controller");
const tasks_service_1 = require("./tasks.service");
const task_entity_1 = require("./entities/task.entity");
const task_recurrence_entity_1 = require("./entities/task-recurrence.entity");
const task_checkin_entity_1 = require("./entities/task-checkin.entity");
const negotiation_entity_1 = require("../negotiations/negotiation.entity");
const customer_entity_1 = require("../customers/entities/customer.entity");
const user_entity_1 = require("../users/user.entity");
const commercial_snapshot_entity_1 = require("../snapshots/entities/commercial-snapshot.entity");
const storage_client_module_1 = require("../../_common/storage-client/storage-client.module");
const notifications_module_1 = require("../../notifications/notifications.module");
const tasks_late_job_1 = require("./jobs/tasks-late.job");
const recurring_tasks_job_1 = require("./jobs/recurring-tasks.job");
const commercial_alerts_job_1 = require("./jobs/commercial-alerts.job");
const commercial_metrics_refresh_job_1 = require("./jobs/commercial-metrics-refresh.job");
const roles_module_1 = require("../roles/roles.module");
let TasksModule = class TasksModule {
};
exports.TasksModule = TasksModule;
exports.TasksModule = TasksModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                task_entity_1.Task,
                task_recurrence_entity_1.TaskRecurrence,
                task_checkin_entity_1.TaskCheckIn,
                negotiation_entity_1.Negotiation,
                customer_entity_1.Customer,
                user_entity_1.User,
                commercial_snapshot_entity_1.CommercialSnapshot,
            ]),
            storage_client_module_1.StorageClientModule,
            notifications_module_1.NotificationsModule,
            roles_module_1.RolesModule,
        ],
        controllers: [tasks_controller_1.TasksController],
        providers: [
            tasks_service_1.TasksService,
            tasks_late_job_1.TasksLateJob,
            recurring_tasks_job_1.RecurringTasksJob,
            commercial_metrics_refresh_job_1.CommercialMetricsRefreshJob,
            commercial_alerts_job_1.CommercialAlertsJob,
        ],
        exports: [tasks_service_1.TasksService],
    })
], TasksModule);
//# sourceMappingURL=tasks.module.js.map