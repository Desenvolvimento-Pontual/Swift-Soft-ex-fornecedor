import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { Response } from 'express';
import { I18nService } from 'nestjs-i18n';
export declare class MulterExceptionFilter implements ExceptionFilter {
    private i18n;
    constructor(i18n: I18nService);
    catch(exception: any, host: ArgumentsHost): Promise<Response<any, Record<string, any>>>;
}
