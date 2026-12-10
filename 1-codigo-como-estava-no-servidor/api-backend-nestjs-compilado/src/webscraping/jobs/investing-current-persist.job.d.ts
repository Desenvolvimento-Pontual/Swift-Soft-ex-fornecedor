import { Repository } from 'typeorm';
import { RedisService } from '../../_common/redis/redis.service';
import { InvestingAssetCurrent } from '../investing-asset-current.entity';
export declare class InvestingCurrentPersistJob {
    private readonly redis;
    private readonly repo;
    private readonly logger;
    private readonly redisCurrentKey;
    constructor(redis: RedisService, repo: Repository<InvestingAssetCurrent>);
    private truncateToHour;
    persistHourly(): Promise<void>;
}
