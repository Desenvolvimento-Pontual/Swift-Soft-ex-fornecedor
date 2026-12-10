import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TaskCheckIn } from '../entities/task-checkin.entity';
import { Task } from '../entities/task.entity';
export declare class RecurringTasksJob implements OnModuleInit {
    private readonly taskRepo;
    private readonly checkInRepo;
    private readonly logger;
    constructor(taskRepo: Repository<Task>, checkInRepo: Repository<TaskCheckIn>);
    onModuleInit(): Promise<void>;
    refreshTodayRecurringTasks(): Promise<void>;
    private isActiveOn;
    private matchesRecurrence;
    private numberArray;
    private toDateOnly;
    private toDateKey;
}
