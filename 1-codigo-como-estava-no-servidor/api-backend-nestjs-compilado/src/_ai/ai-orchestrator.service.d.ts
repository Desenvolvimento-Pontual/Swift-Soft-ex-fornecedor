import { AiUsageService } from './ai-usage.service';
export type TranscriptionSegmentLike = {
    id: string;
    startTime: string;
    endTime?: string;
    text: string;
    speaker?: string;
};
type EmbeddingOptions = {
    model?: string;
    timeoutMs?: number;
    retries?: number;
    userId?: string;
    userName?: string;
    callName?: string;
};
type StrictTextOptions = {
    maxTokens?: number;
    timeoutMs?: number;
    retries?: number;
    chunkMode?: 'chars' | 'lines';
    preserveNonPlaceholderDoubleBrackets?: boolean;
};
type TextTransformStep = {
    promptTemplate: string;
    model?: string;
    opts?: StrictTextOptions;
};
export declare class AiOrchestratorService {
    private readonly aiUsage;
    private readonly logger;
    private readonly DEFAULT_TIMEOUT_MS;
    private readonly RAW_PREVIEW_LIMIT;
    constructor(aiUsage: AiUsageService);
    private escapeRegExp;
    private toPgVectorString;
    private looksLikePlaceholderKey;
    private protectNonPlaceholderDoubleBrackets;
    private restoreNonPlaceholderDoubleBrackets;
    private deepRestoreNonPlaceholderDoubleBrackets;
    private requiresMaxCompletionTokens;
    private applyPromptTemplate;
    private isChunkingEnabled;
    private chunkString;
    private chunkTextByLines;
    private isPlainObject;
    private deepMergeLoose;
    private startAuditFile;
    generateStrictJson(prompt: string, model?: string, opts?: {
        maxTokens?: number;
        timeoutMs?: number;
        retries?: number;
        chunkMode?: 'chars' | 'lines';
        jsonSchema?: {
            name: string;
            schema: any;
            strict?: boolean;
        };
        temperature?: number;
        preserveNonPlaceholderDoubleBrackets?: boolean;
        userId?: string;
        userName?: string;
        callName?: string;
    }): Promise<any>;
    generateStrictText(prompt: string, model?: string, opts?: {
        maxTokens?: number;
        timeoutMs?: number;
        retries?: number;
        chunkMode?: 'chars' | 'lines';
        preserveNonPlaceholderDoubleBrackets?: boolean;
        userId?: string;
        userName?: string;
        callName?: string;
    }): Promise<string>;
    generateEmbedding(input: string, opts?: EmbeddingOptions): Promise<number[]>;
    runTextTransformChain(inputText: string, steps: TextTransformStep[], defaults?: {
        model?: string;
        opts?: StrictTextOptions;
    }): Promise<string>;
    twoPassStrictText(inputText: string, preprocessPromptTemplate: string, mainPromptTemplate: string, cfg?: {
        preprocessModel?: string;
        mainModel?: string;
        preprocessOpts?: StrictTextOptions;
        mainOpts?: StrictTextOptions;
        defaults?: {
            model?: string;
            opts?: StrictTextOptions;
        };
    }): Promise<string>;
    private safeParseJson;
    private msToHms;
    transcribeWithAssemblyAI(buffer: Buffer, _mimeType: string | undefined, fileName: string, opts?: {
        userId?: string;
        requestId?: string;
        callName?: string;
    }): Promise<{
        segments: TranscriptionSegmentLike[];
        durationSeconds: number;
        model: string;
    }>;
}
export {};
