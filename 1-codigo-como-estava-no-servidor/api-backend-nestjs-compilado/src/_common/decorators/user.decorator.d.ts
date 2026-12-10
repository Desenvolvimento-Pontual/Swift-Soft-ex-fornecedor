type JwtUser = {
    userId: string;
    email: string;
    name?: string;
    exp?: number;
};
export declare const User: (...dataOrPipes: (keyof JwtUser | import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>>)[]) => ParameterDecorator;
export {};
