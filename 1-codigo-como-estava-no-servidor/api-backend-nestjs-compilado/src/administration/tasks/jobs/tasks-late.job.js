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
var TasksLateJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksLateJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notifications_service_1 = require("../../../notifications/notifications.service");
const task_entity_1 = require("../entities/task.entity");
let TasksLateJob = TasksLateJob_1 = class TasksLateJob {
    constructor(taskRepo, notificationsService) {
        this.taskRepo = taskRepo;
        this.notificationsService = notificationsService;
        this.logger = new common_1.Logger(TasksLateJob_1.name);
    }
    async markLateTasks() {
        try {
            const now = new Date();
            const tasks = await this.taskRepo
                .createQueryBuilder('task')
                .leftJoinAndSelect('task.owner', 'owner')
                .leftJoinAndSelect('task.createdBy', 'createdBy')
                .leftJoinAndSelect('task.auxiliaryUsers', 'auxiliaryUsers')
                .leftJoinAndSelect('task.recurrence', 'recurrence')
                .where('task.deletedAt IS NULL')
                .andWhere('task.status IN (:...statuses)', {
                statuses: [
                    task_entity_1.TaskStatus.PENDING,
                    task_entity_1.TaskStatus.IN_PROGRESS,
                    task_entity_1.TaskStatus.SCHEDULED,
                ],
            })
                .andWhere(`(
            (recurrence.id IS NULL AND COALESCE(task.dueDate, task.endDate, task.scheduledDate) < :now)
            OR
            (recurrence.id IS NOT NULL AND task.dueDate IS NOT NULL AND task.dueDate < :now)
          )`, { now })
                .getMany();
            if (!tasks.length)
                return;
            for (const task of tasks) {
                task.status = task_entity_1.TaskStatus.LATE;
                await this.taskRepo.save(task);
                const recipientIds = this.recipientIds(task);
                if (!recipientIds.length)
                    continue;
                await this.notificationsService.createMany(recipientIds, 'Tarefa em atraso', `A tarefa "${task.title}" esta em atraso.`, 'task.late', task.id);
            }
            this.logger.log(`Marcadas ${tasks.length} tarefa(s) como atrasadas.`);
        }
        catch (error) {
            this.logger.error(`Falha ao marcar tarefas atrasadas: ${error?.message ?? error}`);
        }
    }
    recipientIds(task) {
        return Array.from(new Set([
            task.owner?.id,
            task.createdBy?.id,
            ...(task.auxiliaryUsers ?? []).map((user) => user.id),
        ].filter((id) => !!id)));
    }
};
exports.TasksLateJob = TasksLateJob;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_10_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksLateJob.prototype, "markLateTasks", null);
exports.TasksLateJob = TasksLateJob = TasksLateJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(task_entity_1.Task)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        notifications_service_1.NotificationsService])
], TasksLateJob);
//# sourceMappingURL=tasks-late.job.js.map