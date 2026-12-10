import { OnModuleDestroy } from '@nestjs/common';
import { Redis as RedisClient } from 'ioredis';
export declare class RedisService implements OnModuleDestroy {
    private readonly logger;
    private client;
    constructor();
    getClient(): RedisClient;
    onModuleDestroy(): Promise<void>;
    incrWithTTL(key: string, ttlSeconds: number): Promise<number>;
    get(key: string): Promise<string | null>;
    set(key: string, value: string, ttlSeconds?: number): Promise<'OK' | null>;
    del(key: string): Promise<number>;
    ttl(key: string): Promise<number>;
}
