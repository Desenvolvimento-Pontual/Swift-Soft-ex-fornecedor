import { NotificationTime, RecurrenceType } from '../entities/task-recurrence.entity';
import { TaskStatus, TaskType } from '../entities/task.entity';
export declare class RecurrenceDto {
    type: RecurrenceType;
    weekDays?: number[];
    monthDays?: number[];
    hour?: number;
    minute?: number;
    notificationTime?: NotificationTime;
}
export declare class CreateTaskDto {
    title: string;
    description?: string;
    type: TaskType;
    dueDate?: Date;
    scheduledDate: Date;
    endDate?: Date;
    status: TaskStatus;
    negotiationId?: string;
    companyId?: string;
    contactId?: string;
    ownerId: string;
    userIds?: string[];
    recurrence?: RecurrenceDto;
}
