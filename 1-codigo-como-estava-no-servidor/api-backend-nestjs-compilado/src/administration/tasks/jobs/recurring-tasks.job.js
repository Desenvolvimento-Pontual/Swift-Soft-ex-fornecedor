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
var RecurringTasksJob_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecurringTasksJob = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const task_checkin_entity_1 = require("../entities/task-checkin.entity");
const task_entity_1 = require("../entities/task.entity");
let RecurringTasksJob = RecurringTasksJob_1 = class RecurringTasksJob {
    constructor(taskRepo, checkInRepo) {
        this.taskRepo = taskRepo;
        this.checkInRepo = checkInRepo;
        this.logger = new common_1.Logger(RecurringTasksJob_1.name);
    }
    async onModuleInit() {
        await this.refreshTodayRecurringTasks();
    }
    async refreshTodayRecurringTasks() {
        try {
            const today = this.toDateKey(new Date());
            const tasks = await this.taskRepo.find({
                where: { deletedAt: null },
                relations: ['recurrence'],
            });
            let refreshed = 0;
            for (const task of tasks) {
                if (!task.recurrence || !this.isActiveOn(task, today))
                    continue;
                const hasCheckIn = await this.checkInRepo.exists({
                    where: {
                        task: { id: task.id },
                        occurrenceDate: today,
                    },
                });
                if (hasCheckIn)
                    continue;
                if (![
                    task_entity_1.TaskStatus.COMPLETED,
                    task_entity_1.TaskStatus.CANCELED,
                    task_entity_1.TaskStatus.LATE,
                ].includes(task.status)) {
                    continue;
                }
                task.status = task_entity_1.TaskStatus.PENDING;
                await this.taskRepo.save(task);
                refreshed += 1;
            }
            if (refreshed > 0) {
                this.logger.log(`Reabertas ${refreshed} tarefa(s) recorrentes para ${today}.`);
            }
        }
        catch (error) {
            this.logger.error(`Falha ao atualizar tarefas recorrentes: ${error?.message ?? error}`);
        }
    }
    isActiveOn(task, dateKey) {
        const date = new Date(`${dateKey}T00:00:00`);
        const start = this.toDateOnly(task.scheduledDate);
        const due = task.dueDate ? this.toDateOnly(task.dueDate) : null;
        const end = task.endDate ? this.toDateOnly(task.endDate) : due;
        if (date < start)
            return false;
        if (end && date > end)
            return false;
        return this.matchesRecurrence(task.recurrence, start, date);
    }
    matchesRecurrence(recurrence, start, date) {
        if (recurrence.type === 'WEEKLY') {
            return this.numberArray(recurrence.weekDays).includes(date.getDay());
        }
        if (recurrence.type === 'MONTHLY') {
            return this.numberArray(recurrence.monthDays).includes(date.getDate());
        }
        if (recurrence.type === 'BIWEEKLY') {
            const weekDays = this.numberArray(recurrence.weekDays);
            if (weekDays.length && !weekDays.includes(date.getDay()))
                return false;
            const diffDays = Math.floor((this.toDateOnly(date).getTime() - start.getTime()) /
                (1000 * 60 * 60 * 24));
            return diffDays >= 0 && diffDays % 14 === 0;
        }
        return false;
    }
    numberArray(value) {
        return (value ?? [])
            .map((item) => Number(item))
            .filter((item) => Number.isInteger(item));
    }
    toDateOnly(date) {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }
    toDateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
};
exports.RecurringTasksJob = RecurringTasksJob;
__decorate([
    (0, schedule_1.Cron)('5 0 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RecurringTasksJob.prototype, "refreshTodayRecurringTasks", null);
exports.RecurringTasksJob = RecurringTasksJob = RecurringTasksJob_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(task_entity_1.Task)),
    __param(1, (0, typeorm_1.InjectRepository)(task_checkin_entity_1.TaskCheckIn)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], RecurringTasksJob);
//# sourceMappingURL=recurring-tasks.job.js.map