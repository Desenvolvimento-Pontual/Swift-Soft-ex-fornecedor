import { Negotiation } from '../../negotiations/negotiation.entity';
import { Customer } from '../../customers/entities/customer.entity';
import { User } from '../../users/user.entity';
import { TaskRecurrence } from './task-recurrence.entity';
import { TaskCheckIn } from './task-checkin.entity';
export declare enum TaskType {
    EMAIL = "EMAIL",
    CALL = "CALL",
    MEETING = "MEETING",
    WHATSAPP = "WHATSAPP",
    FOLLOW_UP = "FOLLOW_UP",
    ONBOARDING = "ONBOARDING",
    IN_PERSON_VISIT = "IN_PERSON_VISIT",
    TASK = "TASK"
}
export declare enum TaskStatus {
    PENDING = "PENDING",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
    CANCELED = "CANCELED",
    LATE = "LATE",
    SCHEDULED = "SCHEDULED"
}
export declare class Task {
    id: string;
    title: string;
    description: string;
    type: TaskType;
    dueDate: Date;
    scheduledDate: Date;
    endDate: Date;
    status: TaskStatus;
    owner: User;
    createdBy: User;
    auxiliaryUsers: User[];
    negotiation: Negotiation;
    customer: Customer;
    contactId: string | null;
    recurrence: TaskRecurrence;
    checkIns: TaskCheckIn[];
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date;
}
