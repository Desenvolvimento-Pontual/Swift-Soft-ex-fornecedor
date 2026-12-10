import { AiUsageService } from './ai-usage.service';
import { ListAiUsageQueryDto, SummaryAiUsageQueryDto } from './ai-usage.schema';
export declare class AiUsageController {
    private readonly usage;
    constructor(usage: AiUsageService);
    findAll(dto: ListAiUsageQueryDto): Promise<import("./ai-usage.schema").AiUsageListResponse>;
    summary(dto: SummaryAiUsageQueryDto): Promise<{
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
