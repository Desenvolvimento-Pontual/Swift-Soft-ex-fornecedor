import { CheckInTaskDto } from './dtos/checkin-task.dto';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { CommercialAlertsJob } from './jobs/commercial-alerts.job';
import { CommercialMetricsRefreshJob } from './jobs/commercial-metrics-refresh.job';
import { TasksService } from './tasks.service';
export declare class TasksController {
    private readonly tasksService;
    private readonly commercialAlertsJob;
    private readonly commercialMetricsRefreshJob;
    constructor(tasksService: TasksService, commercialAlertsJob: CommercialAlertsJob, commercialMetricsRefreshJob: CommercialMetricsRefreshJob);
    create(createTaskDto: CreateTaskDto, userId: string): Promise<import("./entities/task.entity").Task>;
    findAll(query: any): Promise<{
        data: import("./entities/task.entity").Task[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<import("./entities/task.entity").Task>;
    update(id: string, updateTaskDto: UpdateTaskDto, userId: string): Promise<import("./entities/task.entity").Task | {
        message: string;
        data: {
            taskId: string;
            status: import("./entities/task.entity").TaskStatus;
            occurrenceDate: string;
            note: string;
        };
    }>;
    remove(id: string): Promise<import("typeorm").UpdateResult>;
    runCommercialAlerts(): Promise<{
        message: string;
        timestamp: string;
    }>;
    refreshCommercialMetrics(): Promise<{
        message: string;
        data: {
            updatedCustomers: number;
            eligibleNegotiations: number;
        };
        timestamp: string;
    }>;
    checkIn(id: string, body: CheckInTaskDto, userId: string): Promise<{
        message: string;
        data: import("./entities/task-checkin.entity").TaskCheckIn;
    }>;
    uploadCheckInPhoto(checkinId: string, photo: any, userId: string): Promise<{
        message: string;
        data: import("./entities/task-checkin.entity").TaskCheckIn;
    }>;
}
