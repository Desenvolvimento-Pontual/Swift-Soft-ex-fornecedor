export interface ModelPricing {
    input: number;
    cachedInput?: number;
    output: number;
    max?: number;
    inputPerMinute?: number;
}
export declare const AI_MODEL_PRICING: Record<string, ModelPricing>;
export declare function calculateModelCost(model: string, promptTokens?: number, completionTokens?: number, cachedTokens?: number): number;
