"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_MODEL_PRICING = void 0;
exports.calculateModelCost = calculateModelCost;
exports.AI_MODEL_PRICING = {
    'gpt-4o-mini': {
        input: 0.15,
        cachedInput: 0.07,
        output: 0.6,
    },
    'gpt-4o': {
        input: 2.5,
        cachedInput: 1.25,
        output: 10.0,
    },
    'gpt-4o-2024-05-13': {
        input: 5.0,
        output: 15.0,
        max: 15.0,
    },
    'gpt-4.1-nano': {
        input: 0.1,
        cachedInput: 0.03,
        output: 0.4,
    },
    'gpt-4.1': {
        input: 2.0,
        cachedInput: 0.5,
        output: 8.0,
    },
    'gpt-4.1-mini': {
        input: 0.4,
        cachedInput: 0.1,
        output: 1.6,
    },
    'gpt-5.1': {
        input: 1.25,
        cachedInput: 0.13,
        output: 10.0,
    },
    'gpt-5': {
        input: 1.25,
        cachedInput: 0.13,
        output: 10.0,
    },
    'gpt-5-mini': {
        input: 0.25,
        cachedInput: 0.03,
        output: 2.0,
    },
    'gpt-5-nano': {
        input: 0.05,
        cachedInput: 0.01,
        output: 0.4,
    },
    'whisper-1': {
        input: 0,
        output: 0,
        inputPerMinute: 0.006,
    },
    'gpt-4o-transcribe': {
        input: 0,
        output: 0,
        inputPerMinute: 0.006,
    },
    'gpt-4o-transcribe-diarize': {
        input: 0,
        output: 0,
        inputPerMinute: 0.006,
    },
    'gpt-4o-mini-transcribe': {
        input: 0,
        output: 0,
        inputPerMinute: 0.003,
    },
    'assemblyai-transcribe': {
        input: 0,
        output: 0,
        inputPerMinute: 0.00025,
    },
};
function calculateModelCost(model, promptTokens = 0, completionTokens = 0, cachedTokens = 0) {
    const pricing = exports.AI_MODEL_PRICING[model];
    if (!pricing) {
        return 0;
    }
    if (pricing.inputPerMinute !== undefined) {
        const minutes = (promptTokens ?? 0) / 60;
        return minutes * pricing.inputPerMinute;
    }
    if (pricing.max !== undefined) {
        const totalTokens = promptTokens + completionTokens;
        return (totalTokens / 1_000_000) * pricing.max;
    }
    const inputTokens = Math.max(0, promptTokens - cachedTokens);
    const cachedTokensCount = cachedTokens;
    const inputCost = (inputTokens / 1_000_000) * pricing.input;
    const cachedInputPrice = pricing.cachedInput ?? pricing.input;
    const cachedCost = (cachedTokensCount / 1_000_000) * cachedInputPrice;
    const outputCost = (completionTokens / 1_000_000) * pricing.output;
    return inputCost + cachedCost + outputCost;
}
//# sourceMappingURL=ai-model-pricing.config.js.map