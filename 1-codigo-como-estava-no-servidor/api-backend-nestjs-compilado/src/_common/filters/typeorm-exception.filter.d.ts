import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
export declare class TypeOrmExceptionFilter implements ExceptionFilter {
    catch(exception: any, host: ArgumentsHost): void;
}
