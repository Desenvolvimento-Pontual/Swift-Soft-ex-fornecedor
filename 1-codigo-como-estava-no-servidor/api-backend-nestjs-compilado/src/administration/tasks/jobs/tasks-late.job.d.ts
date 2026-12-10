import { Repository } from 'typeorm';
import { NotificationsService } from '../../../notifications/notifications.service';
import { Task } from '../entities/task.entity';
export declare class TasksLateJob {
    private readonly taskRepo;
    private readonly notificationsService;
    private readonly logger;
    constructor(taskRepo: Repository<Task>, notificationsService: NotificationsService);
    markLateTasks(): Promise<void>;
    private recipientIds;
}
