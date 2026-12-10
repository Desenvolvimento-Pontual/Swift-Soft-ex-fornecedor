import { CanActivate, ExecutionContext } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
export declare class CsrfGuard implements CanActivate {
    private i18n;
    constructor(i18n: I18nService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
