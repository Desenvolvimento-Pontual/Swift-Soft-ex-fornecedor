import { Task } from './task.entity';
export declare enum RecurrenceType {
    WEEKLY = "WEEKLY",
    BIWEEKLY = "BIWEEKLY",
    MONTHLY = "MONTHLY"
}
export declare enum NotificationTime {
    FIVE_MINUTES = "FIVE_MINUTES",
    TEN_MINUTES = "TEN_MINUTES",
    FIFTEEN_MINUTES = "FIFTEEN_MINUTES",
    THIRTY_MINUTES = "THIRTY_MINUTES",
    ONE_HOUR = "ONE_HOUR",
    ONE_HOUR_THIRTY = "ONE_HOUR_THIRTY",
    TWO_HOURS = "TWO_HOURS",
    THREE_HOURS = "THREE_HOURS"
}
export declare class TaskRecurrence {
    id: string;
    type: RecurrenceType;
    weekDays: number[];
    monthDays: number[];
    hour: number;
    minute: number;
    notificationTime: NotificationTime;
    task: Task;
    createdAt: Date;
    updatedAt: Date;
}
