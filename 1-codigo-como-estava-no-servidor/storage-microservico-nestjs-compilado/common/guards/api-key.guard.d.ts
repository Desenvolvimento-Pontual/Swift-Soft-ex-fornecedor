import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare class ApiKeyGuard implements CanActivate {
    private keys;
    private healthPublic;
    constructor(cfg: ConfigService);
    canActivate(ctx: ExecutionContext): boolean;
}
