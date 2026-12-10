import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { I18nService } from 'nestjs-i18n';
import { RedisService } from '../../_common/redis/redis.service';
import { RolesService } from '../../administration/roles/roles.service';
export declare class RulesGuard implements CanActivate {
    private reflector;
    private i18n;
    private redis;
    private rolesService;
    private readonly logger;
    constructor(reflector: Reflector, i18n: I18nService, redis: RedisService, rolesService: RolesService);
    canActivate(ctx: ExecutionContext): Promise<boolean>;
}
