type ReasonPayload = {
    type?: 'reasoning';
    scope: string;
    traceId?: string;
    step?: string;
    status?: 'ok' | 'error' | 'needs_ocr' | string;
    message: string;
    details?: Record<string, any>;
};
export declare class ReasoningLogger {
    private scope;
    private traceId?;
    private base;
    constructor(scope: string, traceId?: string);
    step(message: string, step?: string, details?: Record<string, any>): void;
    end(status?: ReasonPayload['status'], details?: Record<string, any>): void;
    error(userMessage: string, details?: Record<string, any>): void;
}
export declare function makeReasoning(scope: string, traceId?: string): ReasoningLogger;
export {};
