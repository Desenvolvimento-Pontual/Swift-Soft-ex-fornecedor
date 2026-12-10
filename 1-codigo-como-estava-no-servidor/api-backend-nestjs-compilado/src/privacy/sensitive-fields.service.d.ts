import { Repository } from 'typeorm';
import { RedisService } from '../_common/redis/redis.service';
import { RolesService } from '../administration/roles/roles.service';
import { SensitiveField } from './sensitive-field.entity';
import { CreateSensitiveFieldInput, UpdateSensitiveFieldInput, SFPaginationInput } from './sensitive-fields.schema';
type Access = 'read' | 'write';
export declare class SensitiveFieldsService {
    private sensitiveFieldRepo;
    private redis;
    private roles;
    constructor(sensitiveFieldRepo: Repository<SensitiveField>, redis: RedisService, roles: RolesService);
    private readonly ENTITY_PII_READ_RULE;
    private readonly ENTITY_PII_WRITE_RULE;
    private cacheKey;
    private effectiveCacheKey;
    list(q: SFPaginationInput): Promise<{
        data: SensitiveField[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    getOne(id: string): Promise<{
        data: SensitiveField;
    }>;
    create(data: CreateSensitiveFieldInput): Promise<{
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
        } & SensitiveField;
    }>;
    update(id: string, data: UpdateSensitiveFieldInput): Promise<{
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
        } & SensitiveField;
    }>;
    remove(id: string): Promise<{
        ok: boolean;
    }>;
    getActiveMap(entity: string, companyId?: string | null): Promise<Record<string, {
        readRule?: string | null;
        writeRule?: string | null;
    }>>;
    getEffectiveMap(entity: string, companyId?: string | null): Promise<Record<string, {
        active: boolean;
        readRule?: string | null;
        writeRule?: string | null;
    }>>;
    getAllowedFields(entity: string, requesterId: string, companyId?: string | null, access?: Access, targetUserId?: string): Promise<Set<string>>;
    sanitizeWritePayload<T extends Record<string, any>>(entity: string, payload: T, requesterId: string, companyId?: string | null): Promise<Partial<T>>;
}
export {};
