import { Logger } from '@nestjs/common';
type Ctx = {
    traceId?: string;
    scope?: string;
    logger?: Logger | Console;
    level?: 'debug' | 'log' | 'warn' | 'error';
};
export declare function startTimer(ctx?: Ctx): {
    log: (label: string, extra?: Record<string, any>) => number;
    end: (extra?: Record<string, any>) => number;
};
export declare function since(t0: bigint): number;
export declare function now(): bigint;
export {};
