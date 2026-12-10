import { Repository } from 'typeorm';
import { StorageClientService } from '../../_common/storage-client/storage-client.service';
import { Customer } from '../customers/entities/customer.entity';
import { Negotiation } from '../negotiations/negotiation.entity';
import { User } from '../users/user.entity';
import { CheckInTaskDto } from './dtos/checkin-task.dto';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { TaskCheckIn } from './entities/task-checkin.entity';
import { TaskRecurrence } from './entities/task-recurrence.entity';
import { Task, TaskStatus } from './entities/task.entity';
type CurrentUser = {
    id: string;
};
export declare class TasksService {
    private readonly taskRepository;
    private readonly negotiationRepository;
    private readonly customerRepository;
    private readonly userRepository;
    private readonly recurrenceRepository;
    private readonly checkInRepository;
    private readonly storage;
    constructor(taskRepository: Repository<Task>, negotiationRepository: Repository<Negotiation>, customerRepository: Repository<Customer>, userRepository: Repository<User>, recurrenceRepository: Repository<TaskRecurrence>, checkInRepository: Repository<TaskCheckIn>, storage: StorageClientService);
    create(createTaskDto: CreateTaskDto, currentUser: CurrentUser): Promise<Task>;
    findAll(query: any): Promise<{
        data: Task[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<Task>;
    update(id: string, updateTaskDto: UpdateTaskDto, currentUser: CurrentUser): Promise<Task | {
        message: string;
        data: {
            taskId: string;
            status: TaskStatus;
            occurrenceDate: string;
            note: string;
        };
    }>;
    remove(id: string): Promise<import("typeorm").UpdateResult>;
    checkIn(taskId: string, payload: CheckInTaskDto, currentUser: CurrentUser): Promise<{
        message: string;
        data: TaskCheckIn;
    }>;
    uploadCheckInPhoto(checkinId: string, photo: any, currentUser: CurrentUser): Promise<{
        message: string;
        data: TaskCheckIn;
    }>;
    updateRecurringTaskStatus(taskId: string, payload: {
        status: TaskStatus;
        occurrenceDate: string;
        note?: string;
    }, currentUser: CurrentUser): Promise<{
        message: string;
        data: {
            taskId: string;
            status: TaskStatus;
            occurrenceDate: string;
            note: string;
        };
    }>;
    private applyRelations;
    private getUserOrFail;
    private getNegotiationOrFail;
    private getCustomerOrFail;
    private assertCanCheckIn;
    private checkAndResetStatusForFutureOccurrences;
}
export {};
