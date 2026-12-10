import { PipeTransform, ArgumentMetadata } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
export declare class ZodValidationPipe implements PipeTransform {
    private i18n;
    constructor(i18n: I18nService);
    transform(value: any, { metatype }: ArgumentMetadata): Promise<any>;
}
