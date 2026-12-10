import { StagesService } from './stages.service';
import { CreateStageDto, StagePaginationDto, UpdateStageDto } from './stages.schema';
export declare class StagesController {
    private readonly stagesService;
    constructor(stagesService: StagesService);
    create(body: CreateStageDto): Promise<{
        message: string;
        data: {
            displayLabel: string;
            id: string;
            funnelId: string | null;
            name: string;
            description: string | null;
            color: string | null;
            order: number;
            funnel?: import("../funnels/funnels.entity").Funnel | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        };
    }>;
    findAll(query: StagePaginationDto): Promise<{
        data: {
            displayLabel: string;
            id: string;
            funnelId: string | null;
            name: string;
            description: string | null;
            color: string | null;
            order: number;
            funnel?: import("../funnels/funnels.entity").Funnel | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        }[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOne(id: string): Promise<{
        displayLabel: string;
        id: string;
        funnelId: string | null;
        name: string;
        description: string | null;
        color: string | null;
        order: number;
        funnel?: import("../funnels/funnels.entity").Funnel | null;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
    }>;
    update(id: string, body: UpdateStageDto): Promise<{
        message: string;
        data: import("./stage.entity").Stage | {
            displayLabel: string;
            id: string;
            funnelId: string | null;
            name: string;
            description: string | null;
            color: string | null;
            order: number;
            funnel?: import("../funnels/funnels.entity").Funnel | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        };
    }>;
    replace(id: string, body: UpdateStageDto): Promise<{
        message: string;
        data: import("./stage.entity").Stage | {
            displayLabel: string;
            id: string;
            funnelId: string | null;
            name: string;
            description: string | null;
            color: string | null;
            order: number;
            funnel?: import("../funnels/funnels.entity").Funnel | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        };
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
    softDelete(id: string): Promise<{
        message: string;
    }>;
}
