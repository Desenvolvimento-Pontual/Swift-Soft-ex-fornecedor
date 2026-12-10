import { AccountBlockService } from '../account-block.service';
import { Repository } from 'typeorm';
import { AccountBlock } from '../account-block.entity';
import { AccountBlockLog } from '../account-block-log.entity';
export declare class BlockCleanupJob {
    private readonly accountBlockRepo;
    private readonly accountBlockLogRepo;
    private blocks;
    private readonly logger;
    constructor(accountBlockRepo: Repository<AccountBlock>, accountBlockLogRepo: Repository<AccountBlockLog>, blocks: AccountBlockService);
    expireBlocks(): Promise<void>;
}
