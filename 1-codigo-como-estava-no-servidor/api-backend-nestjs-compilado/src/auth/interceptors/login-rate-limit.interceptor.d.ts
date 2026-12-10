import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { I18nService } from 'nestjs-i18n';
import { RedisService } from '../../_common/redis/redis.service';
import { SecurityAlertsService } from '../security-alerts.service';
export declare class LoginRateLimitInterceptor implements NestInterceptor {
    private i18n;
    private redis;
    private alerts;
    private readonly WINDOW_MS;
    private readonly MAX_ATTEMPTS_IP;
    private readonly MAX_ATTEMPTS_EMAIL;
    private readonly LOCK_DURATION_MS;
    constructor(i18n: I18nService, redis: RedisService, alerts: SecurityAlertsService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private hashKey;
    private getIpKey;
    private precheckLocks;
    private handleLoginError;
    private handleLoginSuccess;
}
