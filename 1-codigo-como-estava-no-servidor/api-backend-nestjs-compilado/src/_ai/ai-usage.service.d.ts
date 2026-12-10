import { RedisService } from '../_common/redis/redis.service';
import { AiUsageListResponse, AiUsageRecord, ListAiUsageQuery } from './ai-usage.schema';
export declare class AiUsageService {
    private readonly redis;
    private readonly KEY_PREFIX;
    private readonly ALL_IDS_KEY;
    private readonly MODELS_KEY;
    private readonly USERS_KEY;
    constructor(redis: RedisService);
    private getKey;
    private modelIndexKey;
    private userIndexKey;
    private kindIndexKey;
    private aggGlobalKey;
    private aggModelKey;
    private aggUserKey;
    private aggModelUserKey;
    private makeId;
    private getJsonArray;
    private pushUnique;
    private pushId;
    private readAgg;
    private bumpAgg;
    record(params: {
        kind: string;
        model: string;
        userId?: string;
        userName?: string;
        requestId?: string;
        callName?: string;
        promptTokens?: number;
        completionTokens?: number;
        cachedTokens?: number;
        totalTokens?: number;
    }): Promise<AiUsageRecord>;
    findAll(query: ListAiUsageQuery): Promise<AiUsageListResponse>;
    private calculateAggCost;
    private calculateGlobalCost;
    summary(query: {
        model?: string;
        userId?: string;
        kind?: string;
        topModels?: number;
        topUsers?: number;
    }): Promise<{
        global: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
        };
        model: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
            key: string;
        };
        user: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
            key: string;
        };
        modelUser: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
            model: string;
            userId: string;
        };
        byModel?: undefined;
        byUser?: undefined;
    } | {
        global: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
        };
        model: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
            key: string;
        };
        user?: undefined;
        modelUser?: undefined;
        byModel?: undefined;
        byUser?: undefined;
    } | {
        global: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
        };
        user: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
            key: string;
        };
        model?: undefined;
        modelUser?: undefined;
        byModel?: undefined;
        byUser?: undefined;
    } | {
        global: {
            costUsd: number;
            calls: number;
            promptTokens: number;
            completionTokens: number;
            cachedTokens: number;
            totalTokens: number;
            updatedAt: string;
        };
        byModel: any[];
        byUser: any[];
        model?: undefined;
        user?: undefined;
        modelUser?: undefined;
    }>;
}
