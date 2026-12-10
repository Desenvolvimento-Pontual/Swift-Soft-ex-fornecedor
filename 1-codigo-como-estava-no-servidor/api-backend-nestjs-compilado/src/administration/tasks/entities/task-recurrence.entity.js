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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskRecurrence = exports.NotificationTime = exports.RecurrenceType = void 0;
const typeorm_1 = require("typeorm");
const task_entity_1 = require("./task.entity");
var RecurrenceType;
(function (RecurrenceType) {
    RecurrenceType["WEEKLY"] = "WEEKLY";
    RecurrenceType["BIWEEKLY"] = "BIWEEKLY";
    RecurrenceType["MONTHLY"] = "MONTHLY";
})(RecurrenceType || (exports.RecurrenceType = RecurrenceType = {}));
var NotificationTime;
(function (NotificationTime) {
    NotificationTime["FIVE_MINUTES"] = "FIVE_MINUTES";
    NotificationTime["TEN_MINUTES"] = "TEN_MINUTES";
    NotificationTime["FIFTEEN_MINUTES"] = "FIFTEEN_MINUTES";
    NotificationTime["THIRTY_MINUTES"] = "THIRTY_MINUTES";
    NotificationTime["ONE_HOUR"] = "ONE_HOUR";
    NotificationTime["ONE_HOUR_THIRTY"] = "ONE_HOUR_THIRTY";
    NotificationTime["TWO_HOURS"] = "TWO_HOURS";
    NotificationTime["THREE_HOURS"] = "THREE_HOURS";
})(NotificationTime || (exports.NotificationTime = NotificationTime = {}));
let TaskRecurrence = class TaskRecurrence {
};
exports.TaskRecurrence = TaskRecurrence;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], TaskRecurrence.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: RecurrenceType,
    }),
    __metadata("design:type", String)
], TaskRecurrence.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)('simple-array', { nullable: true }),
    __metadata("design:type", Array)
], TaskRecurrence.prototype, "weekDays", void 0);
__decorate([
    (0, typeorm_1.Column)('simple-array', { nullable: true }),
    __metadata("design:type", Array)
], TaskRecurrence.prototype, "monthDays", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], TaskRecurrence.prototype, "hour", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], TaskRecurrence.prototype, "minute", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: NotificationTime,
        nullable: true,
    }),
    __metadata("design:type", String)
], TaskRecurrence.prototype, "notificationTime", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => task_entity_1.Task, (task) => task.recurrence),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", task_entity_1.Task)
], TaskRecurrence.prototype, "task", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], TaskRecurrence.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], TaskRecurrence.prototype, "updatedAt", void 0);
exports.TaskRecurrence = TaskRecurrence = __decorate([
    (0, typeorm_1.Entity)('task_recurrences')
], TaskRecurrence);
//# sourceMappingURL=task-recurrence.entity.js.map