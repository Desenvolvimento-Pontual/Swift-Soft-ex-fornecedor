import { NotificationTime } from '../entities/task-recurrence.entity';
import { TaskStatus, TaskType } from '../entities/task.entity';
import { RecurrenceDto } from './create-task.dto';
export declare class UpdateTaskDto {
    title?: string;
    description?: string;
    type?: TaskType;
    status?: TaskStatus;
    dueDate?: Date;
    scheduledDate?: Date;
    endDate?: Date;
    recurringDates?: string[];
    negotiationId?: string;
    companyId?: string;
    contactId?: string;
    ownerId?: string;
    userIds?: string[];
    notificationTime?: NotificationTime;
    recurrence?: RecurrenceDto;
    occurrenceDate?: string;
    occurrenceNote?: string;
}
