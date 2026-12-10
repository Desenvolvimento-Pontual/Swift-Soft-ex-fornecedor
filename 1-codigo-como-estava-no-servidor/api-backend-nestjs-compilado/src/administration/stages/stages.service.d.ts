import { Repository } from 'typeorm';
import { Stage } from './stage.entity';
import { CreateStageDto, StagePaginationDto, UpdateStageDto } from './stages.schema';
export declare class StagesService {
    private readonly stageRepo;
    constructor(stageRepo: Repository<Stage>);
    create(dto: CreateStageDto): Promise<{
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
    update(id: string, dto: UpdateStageDto): Promise<{
        message: string;
        data: Stage | {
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
    softDelete(id: string): Promise<{
        message: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
