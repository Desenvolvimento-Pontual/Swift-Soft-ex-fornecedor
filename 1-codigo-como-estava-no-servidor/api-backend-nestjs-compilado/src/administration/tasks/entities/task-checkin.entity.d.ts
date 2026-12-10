import { Task } from './task.entity';
import { User } from '../../users/user.entity';
export declare class TaskCheckIn {
    id: string;
    task: Task;
    user: User;
    occurrenceDate: string;
    latitude: number;
    longitude: number;
    accuracy?: number;
    note?: string;
    photoUrl?: string;
    createdAt: Date;
}
