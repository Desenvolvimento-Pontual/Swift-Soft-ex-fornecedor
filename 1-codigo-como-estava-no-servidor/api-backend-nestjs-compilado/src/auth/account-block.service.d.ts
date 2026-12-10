import { RedisService } from '../_common/redis/redis.service';
import { Repository } from 'typeorm';
import { AccountBlock } from './account-block.entity';
import { AccountBlockLog } from './account-block-log.entity';
export type BlockInfo = {
    blockedAt: string;
    blockedBy?: string;
    reason?: string;
    until?: string | null;
};
export type BlockStatus = 'active' | 'unblocked' | 'expired';
export type BlockAction = 'block' | 'unblock' | 'expire';
export declare class AccountBlockService {
    private redis;
    private abRepo;
    private logRepo;
    constructor(redis: RedisService, abRepo: Repository<AccountBlock>, logRepo: Repository<AccountBlockLog>);
    private keyByUser;
    private keyByEmailHash;
    private secondsUntil;
    getBlockByEmail(email: string): Promise<BlockInfo>;
    getBlockByUser(userId: string): Promise<BlockInfo>;
    isBlockedEmail(email: string): Promise<boolean>;
    isBlockedUser(userId: string): Promise<boolean>;
    private logEvent;
    private createDbBlock;
    private closeActiveBlocks;
    blockByUser(userId: string, info: BlockInfo, userEmail?: string): Promise<void>;
    blockByEmail(email: string, info: BlockInfo): Promise<void>;
    unblockByUser(userId: string, userEmail?: string): Promise<void>;
    unblockByEmail(email: string, actorId?: string): Promise<void>;
    listBlocks(q: {
        page: number;
        limit: number;
        search?: string;
        sortBy: 'blockedAt' | 'until' | 'email' | 'userName';
        sortOrder: 'asc' | 'desc';
    }): Promise<{
        data: AccountBlock[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    listHistory(q: {
        page: number;
        limit: number;
        search?: string;
        sortBy: 'createdAt' | 'action';
        sortOrder: 'asc' | 'desc';
    }): Promise<{
        data: AccountBlockLog[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
}
