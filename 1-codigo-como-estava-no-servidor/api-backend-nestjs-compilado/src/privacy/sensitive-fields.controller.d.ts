import { SensitiveFieldsService } from './sensitive-fields.service';
import { CreateSensitiveFieldDto, UpdateSensitiveFieldDto, SFPaginationDto, MapQuery } from './sensitive-fields.schema';
export declare class SensitiveFieldsController {
    private svc;
    constructor(svc: SensitiveFieldsService);
    create(body: CreateSensitiveFieldDto): Promise<{
        data: {
            entity: string;
            field: string;
            moduleName: string;
            label: string;
            description: string;
            readRule: string;
            writeRule: string;
            active: boolean;
            companyId: string;
        } & import("./sensitive-field.entity").SensitiveField;
    }>;
    effectiveMap(q: MapQuery): Promise<{
        data: Record<string, {
            active: boolean;
            readRule?: string | null;
            writeRule?: string | null;
        }>;
    }>;
    activeMap(q: MapQuery): Promise<{
        data: Record<string, {
            readRule?: string | null;
            writeRule?: string | null;
        }>;
    }>;
    getOne(id: string): Promise<{
        data: import("./sensitive-field.entity").SensitiveField;
    }>;
    list(q: SFPaginationDto): Promise<{
        data: import("./sensitive-field.entity").SensitiveField[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    update(id: string, body: UpdateSensitiveFieldDto): Promise<{
        data: {
            entity: string;
            companyId: string | null;
            field: string;
            moduleName: string | null;
            label: string | null;
            description: string | null;
            readRule: string | null;
            writeRule: string | null;
            active: boolean;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        } & import("./sensitive-field.entity").SensitiveField;
    }>;
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
