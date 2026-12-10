import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { I18nService } from 'nestjs-i18n';
import { RedisService } from '../../_common/redis/redis.service';
export declare class RateLimitInterceptor implements NestInterceptor {
    private i18n;
    private redis;
    private readonly WINDOW_MS;
    private readonly MAX_REQUESTS;
    constructor(i18n: I18nService, redis: RedisService);
    intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>>;
    private getKey;
}
