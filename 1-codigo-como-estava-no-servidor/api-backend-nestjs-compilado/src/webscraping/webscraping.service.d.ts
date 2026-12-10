import { Repository } from 'typeorm';
import { RedisService } from '../_common/redis/redis.service';
import { RealtimeService } from '../_common/realtime/realtime.service';
import { InvestingAssetHistory } from './investing-asset-history.entity';
import { InvestingAssetCurrent } from './investing-asset-current.entity';
export declare class WebscrapingService {
    private readonly historyRepo;
    private readonly currentRepo;
    private readonly redisService;
    private readonly realtime;
    private readonly logger;
    private readonly redisSnapshotKey;
    private readonly redisSnapshotTtlSeconds;
    private readonly redisCurrentKey;
    private readonly redisCurrentTtlSeconds;
    private lastSnapshot;
    private history;
    private isRefreshing;
    private isRefreshingCurrent;
    private readonly refreshIntervalMs;
    private readonly maxHistoryEntries;
    constructor(historyRepo: Repository<InvestingAssetHistory>, currentRepo: Repository<InvestingAssetCurrent>, redisService: RedisService, realtime: RealtimeService);
    private scrapeInvestingCurrentDirect;
    refreshInvestingCurrentNow(): Promise<void>;
    private refreshNow;
    private ensureSnapshot;
    getInvestingAll(): Promise<any>;
    getInvestingCurrent(): Promise<any>;
    getInvestingNews(limit?: number): Promise<any>;
    getInvestingAssets(): Promise<any>;
    getInvestingAssetById(id: string): Promise<any>;
    getInvestingCurrentHistory(options?: {
        assetId?: string;
        limit?: number;
    }): Promise<InvestingAssetCurrent[]>;
}
