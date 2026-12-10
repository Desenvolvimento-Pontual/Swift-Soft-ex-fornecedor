"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AiOrchestratorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiOrchestratorService = void 0;
const common_1 = require("@nestjs/common");
const assemblyai_1 = require("assemblyai");
const fs = __importStar(require("node:fs/promises"));
const os = __importStar(require("node:os"));
const path = __importStar(require("node:path"));
const ai_usage_service_1 = require("./ai-usage.service");
let AiOrchestratorService = AiOrchestratorService_1 = class AiOrchestratorService {
    constructor(aiUsage) {
        this.aiUsage = aiUsage;
        this.logger = new common_1.Logger(AiOrchestratorService_1.name);
        this.DEFAULT_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS ?? 20000);
        this.RAW_PREVIEW_LIMIT = Number(process.env.AI_RAW_PREVIEW_LIMIT ?? 2000);
    }
    escapeRegExp(s) {
        return String(s ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    toPgVectorString(v) {
        const arr = Array.isArray(v) ? v : [];
        return `[${arr.map((n) => Number(n).toString()).join(',')}]`;
    }
    looksLikePlaceholderKey(inner) {
        const t = String(inner ?? '').trim();
        if (!t)
            return false;
        if (!/^[A-Z0-9_]{2,120}$/.test(t))
            return false;
        if (t !== t.toUpperCase())
            return false;
        return t.includes('_');
    }
    protectNonPlaceholderDoubleBrackets(input) {
        const src = String(input ?? '');
        const blocks = [];
        let n = 0;
        const out = src.replace(/\[\[[\s\S]*?\]\]/g, (m) => {
            const inner = m.slice(2, -2);
            if (this.looksLikePlaceholderKey(inner))
                return m;
            n += 1;
            const token = `__IMMUTABLE_BLOCK_${n}__`;
            blocks.push({ token, original: m });
            return token;
        });
        return { text: out, blocks };
    }
    restoreNonPlaceholderDoubleBrackets(output, blocks) {
        let out = String(output ?? '');
        for (const b of blocks ?? []) {
            if (!b?.token)
                continue;
            out = out.split(b.token).join(b.original ?? '');
        }
        return out;
    }
    deepRestoreNonPlaceholderDoubleBrackets(v, blocks) {
        if (typeof v === 'string') {
            return this.restoreNonPlaceholderDoubleBrackets(v, blocks);
        }
        if (Array.isArray(v)) {
            return v.map((x) => this.deepRestoreNonPlaceholderDoubleBrackets(x, blocks));
        }
        if (this.isPlainObject(v)) {
            const out = {};
            for (const [k, val] of Object.entries(v)) {
                out[k] = this.deepRestoreNonPlaceholderDoubleBrackets(val, blocks);
            }
            return out;
        }
        return v;
    }
    requiresMaxCompletionTokens(model) {
        const m = String(model ?? '').toLowerCase();
        return (m.includes('gpt-4o') ||
            m.includes('gpt-4o-2024-08-06') ||
            m.includes('gpt-4o-2024-11-20') ||
            m.startsWith('gpt-4.1') ||
            m.startsWith('gpt-5') ||
            m.startsWith('gpt-5-mini') ||
            m.startsWith('gpt-5.1') ||
            m.includes('o1') ||
            m.includes('o3'));
    }
    applyPromptTemplate(template, vars) {
        let out = String(template ?? '');
        for (const [k, v] of Object.entries(vars ?? {})) {
            const key = this.escapeRegExp(String(k));
            const re = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g');
            out = out.replace(re, String(v ?? ''));
        }
        return out;
    }
    isChunkingEnabled() {
        const raw = String(process.env.AI_PROMPT_CHUNKING ?? 'true').toLowerCase();
        return !(raw === '0' || raw === 'false' || raw === 'off' || raw === 'no');
    }
    chunkString(s, limit) {
        const src = String(s ?? '');
        const lim = Math.max(1000, Number(limit || 0));
        if (src.length <= lim)
            return [src];
        const chunks = [];
        for (let i = 0; i < src.length; i += lim) {
            chunks.push(src.slice(i, i + lim));
        }
        return chunks;
    }
    chunkTextByLines(s, limit) {
        const src = String(s ?? '');
        const lim = Math.max(1000, Number(limit || 0));
        if (src.length <= lim)
            return [src];
        const lines = src.split('\n');
        const chunks = [];
        let acc = '';
        const pushAcc = () => {
            if (acc.trim().length)
                chunks.push(acc);
            acc = '';
        };
        for (const line of lines) {
            const next = acc.length ? `${acc}\n${line}` : line;
            if (next.length > lim) {
                if (!acc.length && line.length > lim) {
                    chunks.push(...this.chunkString(line, lim));
                    continue;
                }
                pushAcc();
                acc = line;
            }
            else {
                acc = next;
            }
        }
        pushAcc();
        return chunks.length ? chunks : [src];
    }
    isPlainObject(v) {
        return !!v && typeof v === 'object' && !Array.isArray(v);
    }
    deepMergeLoose(a, b) {
        if (Array.isArray(a) && Array.isArray(b))
            return [...a, ...b];
        if (this.isPlainObject(a) && this.isPlainObject(b)) {
            const out = { ...a };
            for (const k of Object.keys(b)) {
                if (k in out)
                    out[k] = this.deepMergeLoose(out[k], b[k]);
                else
                    out[k] = b[k];
            }
            return out;
        }
        return b ?? a;
    }
    async startAuditFile(kind, model, payload) {
        const enabled = !!process.env.AI_LOG_PROMPTS && process.env.AI_LOG_PROMPTS !== '0';
        if (!enabled) {
            return {
                filePath: '',
                append: async () => void 0,
            };
        }
        const baseDir = process.env.AI_LOG_DIR ||
            path.join(process.cwd(), 'storage', 'ai-prompts');
        const ts = new Date().toISOString().replace(/[:.]/g, '-');
        const safeModel = String(model || '')
            .replace(/[^\w.\-]+/g, '_')
            .slice(0, 80);
        const fname = `${ts}-${kind}-${safeModel}.txt`;
        const filePath = path.join(baseDir, fname);
        const body = JSON.stringify(payload, null, 2) + '\n';
        await fs.mkdir(baseDir, { recursive: true });
        await fs.writeFile(filePath, body, 'utf8');
        const append = async (chunk) => {
            await fs.appendFile(filePath, chunk, 'utf8');
        };
        this.logger.log(`[AUDITORIA] Arquivo de IO criado: ${filePath}`);
        return { filePath, append };
    }
    async generateStrictJson(prompt, model = process.env.AI_CHECKLIST_MODEL || 'gpt-4o-mini', opts) {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey)
            throw new common_1.InternalServerErrorException('OPENAI_API_KEY não configurada no ambiente');
        const PROMPT_HARD_LIMIT = Number(process.env.AI_PROMPT_CHAR_LIMIT ?? 120_000);
        const chunking = this.isChunkingEnabled();
        const mode = opts?.chunkMode ?? 'chars';
        const rawPrompt = String(prompt || '');
        const protectedPromptPack = opts?.preserveNonPlaceholderDoubleBrackets
            ? this.protectNonPlaceholderDoubleBrackets(rawPrompt)
            : { text: rawPrompt, blocks: [] };
        const immutableBlocks = protectedPromptPack.blocks ?? [];
        const effectivePrompt = protectedPromptPack.text;
        const chunks = chunking && effectivePrompt.length > PROMPT_HARD_LIMIT
            ? mode === 'lines'
                ? this.chunkTextByLines(effectivePrompt, PROMPT_HARD_LIMIT)
                : this.chunkString(effectivePrompt, PROMPT_HARD_LIMIT)
            : [effectivePrompt];
        const retries = Math.max(0, Number(opts?.retries ?? process.env.AI_RETRIES ?? 1));
        const timeoutMs = Number(opts?.timeoutMs ?? this.DEFAULT_TIMEOUT_MS);
        const headersBase = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        };
        const normalizeModel = (m) => {
            return String(m ?? '')
                .trim()
                .toLowerCase();
        };
        const buildChatBody = (userContent, meta, forceNoTemperature = false) => {
            const m = normalizeModel(model);
            const body = {
                model,
                messages: [
                    {
                        role: 'system',
                        content: 'Você é rigoroso. Responda ESTRITAMENTE um ÚNICO JSON válido UTF-8. Não use markdown, não explique, não adicione texto fora do JSON.',
                    },
                    ...(meta
                        ? [
                            {
                                role: 'system',
                                content: `Meta de chunk: ${JSON.stringify(meta)}`,
                            },
                        ]
                        : []),
                    ...(immutableBlocks.length
                        ? [
                            {
                                role: 'system',
                                content: 'Há trechos imutáveis representados por tokens do tipo __IMMUTABLE_BLOCK_N__. Você DEVE preservar esses tokens exatamente (não remover, não alterar, não renomear).',
                            },
                        ]
                        : []),
                    { role: 'user', content: userContent },
                ],
                response_format: { type: 'json_object' },
            };
            if (!forceNoTemperature && !m.startsWith('gpt-5')) {
                body.temperature = opts?.temperature ?? 0;
            }
            if (opts?.jsonSchema) {
                body.response_format = {
                    type: 'json_schema',
                    json_schema: {
                        name: opts.jsonSchema.name,
                        schema: opts.jsonSchema.schema,
                        strict: opts.jsonSchema.strict ?? true,
                    },
                };
            }
            const rawMax = opts?.maxTokens ?? process.env.AI_MAX_TOKENS;
            const max = Number(rawMax);
            if (Number.isFinite(max) && max > 0) {
                if (this.requiresMaxCompletionTokens(model)) {
                    body.max_completion_tokens = max;
                }
                else {
                    body.max_tokens = max;
                }
            }
            return body;
        };
        const runSingle = async (userContent, meta) => {
            const ioAudit = await this.startAuditFile('chat.completions', model, buildChatBody(userContent, meta, false)).catch((err) => {
                this.logger.error(`[AUDITORIA] Falha ao iniciar arquivo de IO: ${err?.message || err}`);
                return { filePath: '', append: async () => void 0 };
            });
            const doOnce = async (_attempt) => {
                const ctrl = new AbortController();
                const to = setTimeout(() => ctrl.abort(), timeoutMs);
                try {
                    let forceNoTemperature = false;
                    for (let inner = 0; inner < 2; inner++) {
                        const chatBody = buildChatBody(userContent, meta, forceNoTemperature);
                        const chat = await fetch('https://api.openai.com/v1/chat/completions', {
                            method: 'POST',
                            headers: headersBase,
                            body: JSON.stringify(chatBody),
                            signal: ctrl.signal,
                        });
                        const reqId = chat.headers.get('x-request-id') || undefined;
                        this.logger.log(`[chat.completions] model=${model} HTTP ${chat.status} ${chat.statusText} reqId=${reqId ?? '-'}`);
                        if (!chat.ok) {
                            const raw = await chat.text().catch(() => '(sem corpo)');
                            let errObj = null;
                            try {
                                errObj = JSON.parse(raw);
                            }
                            catch { }
                            if (!forceNoTemperature &&
                                errObj?.error?.param === 'temperature' &&
                                errObj?.error?.code === 'unsupported_value') {
                                forceNoTemperature = true;
                                continue;
                            }
                            const preview = raw.slice(0, this.RAW_PREVIEW_LIMIT);
                            this.logger.error(`[chat.completions] body: ${preview}`);
                            const msg = `chat.completions falhou: ${chat.status} ${chat.statusText}`;
                            const err = new Error(msg);
                            err.status = chat.status;
                            err.requestId = reqId;
                            err.bodyPreview = preview;
                            throw err;
                        }
                        const data = (await chat.json());
                        const usage = data?.usage ?? {};
                        const promptTokens = usage?.prompt_tokens;
                        const completionTokens = usage?.completion_tokens;
                        const totalTokens = usage?.total_tokens;
                        const cachedTokens = usage?.prompt_tokens_details?.cached_tokens ??
                            usage?.cached_tokens ??
                            0;
                        try {
                            await this.aiUsage.record({
                                kind: 'chat.completions',
                                model,
                                userId: opts?.userId,
                                userName: opts?.userName,
                                requestId: reqId ?? data?.id,
                                callName: opts?.callName,
                                promptTokens,
                                completionTokens,
                                cachedTokens,
                                totalTokens,
                            });
                        }
                        catch (e) {
                            this.logger.error(`[AI_USAGE] Falha ao gravar uso: ${e?.message || e}`);
                        }
                        const msg = data?.choices?.[0]?.message;
                        let text = msg?.content ?? '';
                        if (Array.isArray(text)) {
                            text = text.map((p) => p?.text ?? p?.value ?? '').join('');
                        }
                        text =
                            text ||
                                data?.output_text ||
                                data?.output?.[0]?.content?.[0]?.text ||
                                '';
                        const cleaned = String(text ?? '');
                        if (!cleaned.trim()) {
                            try {
                                await ioAudit.append('RAW_RESPONSE_JSON: ' +
                                    JSON.stringify(data, null, 2) +
                                    '\n\n');
                            }
                            catch (e) {
                                this.logger.error(`[AUDITORIA] Falha ao anexar JSON bruto: ${e?.message || e}`);
                            }
                            const e = new Error('EMPTY_MODEL_OUTPUT');
                            e.code = 'EMPTY_MODEL_OUTPUT';
                            e.finishReason = data?.choices?.[0]?.finish_reason;
                            e.requestId = data?.id || undefined;
                            throw e;
                        }
                        try {
                            await ioAudit.append('Retorno: ' + String(text) + '\n\n');
                        }
                        catch (e) {
                            this.logger.error(`[AUDITORIA] Falha ao anexar retorno ao arquivo: ${e?.message || e}`);
                        }
                        try {
                            const parsed = this.safeParseJson(text);
                            return immutableBlocks.length
                                ? this.deepRestoreNonPlaceholderDoubleBrackets(parsed, immutableBlocks)
                                : parsed;
                        }
                        catch (_parseErr) {
                            try {
                                await ioAudit.append('RAW_RESPONSE_JSON: ' +
                                    JSON.stringify(data, null, 2) +
                                    '\n\n');
                            }
                            catch (e) {
                                this.logger.error(`[AUDITORIA] Falha ao anexar JSON bruto: ${e?.message || e}`);
                            }
                            const preview = String(text).slice(0, this.RAW_PREVIEW_LIMIT);
                            this.logger.error(`[chat.completions] JSON parse error. raw preview:\n${preview}`);
                            const e = new Error(`JSON inválido retornado pelo modelo`);
                            e.code = 'JSON_PARSE_ERROR';
                            e.requestId = data?.id || undefined;
                            e.rawPreview = preview;
                            throw e;
                        }
                    }
                    throw new Error('Falha inesperada ao aplicar fallback de temperature');
                }
                finally {
                    clearTimeout(to);
                }
            };
            let lastErr;
            for (let i = 0; i <= retries; i++) {
                try {
                    return await doOnce(i + 1);
                }
                catch (e) {
                    if (e?.name === 'AbortError' ||
                        String(e?.message).includes('aborted')) {
                        const err = new Error(`AI_REQUEST_TIMEOUT after ${timeoutMs} ms`);
                        err.code = 'AI_TIMEOUT';
                        lastErr = err;
                    }
                    else {
                        lastErr = e;
                    }
                    if (i < retries) {
                        const backoff = 300 * (i + 1);
                        await new Promise((r) => setTimeout(r, backoff));
                    }
                }
            }
            const msg = lastErr?.message ?? 'Erro desconhecido na IA';
            const status = lastErr?.status;
            const requestId = lastErr?.requestId;
            const bodyPreview = lastErr?.bodyPreview ?? lastErr?.rawPreview;
            const code = lastErr?.code;
            const composed = `${code ? `[${code}] ` : ''}${msg}` +
                `${status ? ` (status ${status})` : ''}` +
                `${requestId ? ` [reqId=${requestId}]` : ''}` +
                `${bodyPreview ? ` :: ${String(bodyPreview).slice(0, this.RAW_PREVIEW_LIMIT)}` : ''}`;
            throw new common_1.InternalServerErrorException(composed);
        };
        if (chunks.length === 1) {
            return runSingle(chunks[0]);
        }
        let acc = {};
        const total = chunks.length;
        for (let i = 0; i < total; i++) {
            const header = `Este é o chunk ${i + 1} de ${total} de um prompt maior. ` +
                `Extraia/retorne SOMENTE informações suportadas por este trecho. ` +
                `Se precisar completar o JSON final, não invente fatos ausentes.`;
            const chunkPrompt = `${header}\n\n${chunks[i]}`;
            const part = await runSingle(chunkPrompt, {
                chunkIndex: i,
                totalChunks: total,
            });
            acc = this.deepMergeLoose(acc, part);
        }
        return acc;
    }
    async generateStrictText(prompt, model = process.env.AI_CHECKLIST_MODEL || 'gpt-4o-mini', opts) {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey)
            throw new common_1.InternalServerErrorException('OPENAI_API_KEY não configurada no ambiente');
        const PROMPT_HARD_LIMIT = Number(process.env.AI_PROMPT_CHAR_LIMIT ?? 120_000);
        const chunking = this.isChunkingEnabled();
        const mode = opts?.chunkMode ?? 'chars';
        const rawPrompt = String(prompt || '');
        const protectedPromptPack = opts?.preserveNonPlaceholderDoubleBrackets
            ? this.protectNonPlaceholderDoubleBrackets(rawPrompt)
            : { text: rawPrompt, blocks: [] };
        const immutableBlocks = protectedPromptPack.blocks ?? [];
        const effectivePrompt = protectedPromptPack.text;
        const chunks = chunking && effectivePrompt.length > PROMPT_HARD_LIMIT
            ? mode === 'lines'
                ? this.chunkTextByLines(effectivePrompt, PROMPT_HARD_LIMIT)
                : this.chunkString(effectivePrompt, PROMPT_HARD_LIMIT)
            : [effectivePrompt];
        const retries = Math.max(0, Number(opts?.retries ?? process.env.AI_RETRIES ?? 1));
        const timeoutMs = Number(opts?.timeoutMs ?? this.DEFAULT_TIMEOUT_MS);
        const headersBase = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        };
        const buildChatBody = (userContent, meta) => {
            const body = {
                model,
                messages: [
                    {
                        role: 'system',
                        content: 'Você é rigoroso. Responda ESTRITAMENTE APENAS com TEXTO UTF-8. Não use markdown, não explique, não adicione rótulos, não inclua JSON.',
                    },
                    ...(meta
                        ? [
                            {
                                role: 'system',
                                content: `Meta de chunk: ${JSON.stringify(meta)}`,
                            },
                        ]
                        : []),
                    ...(immutableBlocks.length
                        ? [
                            {
                                role: 'system',
                                content: 'Há trechos imutáveis representados por tokens do tipo __IMMUTABLE_BLOCK_N__. Você DEVE preservar esses tokens exatamente (não remover, não alterar, não renomear).',
                            },
                        ]
                        : []),
                    { role: 'user', content: userContent },
                ],
            };
            const rawMax = opts?.maxTokens ?? process.env.AI_MAX_TOKENS;
            const max = Number(rawMax);
            if (Number.isFinite(max) && max > 0) {
                if (this.requiresMaxCompletionTokens(model)) {
                    body.max_completion_tokens = max;
                }
                else {
                    body.max_tokens = max;
                }
            }
            return body;
        };
        const runSingle = async (userContent, meta) => {
            const chatBody = buildChatBody(userContent, meta);
            const ioAudit = await this.startAuditFile('chat.completions.text', model, chatBody).catch((err) => {
                this.logger.error(`[AUDITORIA] Falha ao iniciar arquivo de IO: ${err?.message || err}`);
                return { filePath: '', append: async () => void 0 };
            });
            const doOnce = async (_attempt) => {
                const ctrl = new AbortController();
                const to = setTimeout(() => ctrl.abort(), timeoutMs);
                try {
                    const chat = await fetch('https://api.openai.com/v1/chat/completions', {
                        method: 'POST',
                        headers: headersBase,
                        body: JSON.stringify(chatBody),
                        signal: ctrl.signal,
                    });
                    const reqId = chat.headers.get('x-request-id') || undefined;
                    this.logger.log(`[chat.completions.text] HTTP ${chat.status} ${chat.statusText} reqId=${reqId ?? '-'}`);
                    if (!chat.ok) {
                        const t = await chat.text().catch(() => '(sem corpo)');
                        const preview = t.slice(0, this.RAW_PREVIEW_LIMIT);
                        this.logger.error(`[chat.completions.text] body: ${preview}`);
                        const msg = `chat.completions falhou: ${chat.status} ${chat.statusText}`;
                        const err = new Error(msg);
                        err.status = chat.status;
                        err.requestId = reqId;
                        err.bodyPreview = preview;
                        throw err;
                    }
                    const data = (await chat.json());
                    const usage = data?.usage ?? {};
                    const promptTokens = usage?.prompt_tokens;
                    const completionTokens = usage?.completion_tokens;
                    const totalTokens = usage?.total_tokens;
                    const cachedTokens = usage?.prompt_tokens_details?.cached_tokens ??
                        usage?.cached_tokens ??
                        0;
                    try {
                        await this.aiUsage.record({
                            kind: 'chat.completions.text',
                            model,
                            userId: opts?.userId,
                            userName: opts?.userName,
                            requestId: reqId ?? data?.id,
                            callName: opts?.callName,
                            promptTokens,
                            completionTokens,
                            cachedTokens,
                            totalTokens,
                        });
                    }
                    catch (e) {
                        this.logger.error(`[AI_USAGE] Falha ao gravar uso: ${e?.message || e}`);
                    }
                    const msg = data?.choices?.[0]?.message;
                    let text = msg?.content ?? '';
                    if (Array.isArray(text)) {
                        text = text.map((p) => p?.text ?? p?.value ?? '').join('');
                    }
                    text =
                        text ||
                            data?.output_text ||
                            data?.output?.[0]?.content?.[0]?.text ||
                            '';
                    const cleaned = String(text ?? '');
                    if (!cleaned.trim()) {
                        try {
                            await ioAudit.append('RAW_RESPONSE_JSON: ' + JSON.stringify(data, null, 2) + '\n\n');
                        }
                        catch (e) {
                            this.logger.error(`[AUDITORIA] Falha ao anexar JSON bruto: ${e?.message || e}`);
                        }
                        const e = new Error('EMPTY_MODEL_OUTPUT');
                        e.code = 'EMPTY_MODEL_OUTPUT';
                        e.finishReason = data?.choices?.[0]?.finish_reason;
                        e.requestId = data?.id || undefined;
                        throw e;
                    }
                    try {
                        await ioAudit.append(String(text) + '\n');
                    }
                    catch (e) {
                        this.logger.error(`[AUDITORIA] Falha ao anexar retorno ao arquivo: ${e?.message || e}`);
                    }
                    const out = String(text ?? '').trim();
                    return immutableBlocks.length
                        ? this.restoreNonPlaceholderDoubleBrackets(out, immutableBlocks)
                        : out;
                }
                finally {
                    clearTimeout(to);
                }
            };
            let lastErr;
            for (let i = 0; i <= retries; i++) {
                try {
                    return await doOnce(i + 1);
                }
                catch (e) {
                    if (e?.name === 'AbortError' ||
                        String(e?.message).includes('aborted')) {
                        const err = new Error(`AI_REQUEST_TIMEOUT after ${timeoutMs} ms`);
                        err.code = 'AI_TIMEOUT';
                        lastErr = err;
                    }
                    else {
                        lastErr = e;
                    }
                    if (i < retries) {
                        const backoff = 300 * (i + 1);
                        await new Promise((r) => setTimeout(r, backoff));
                    }
                }
            }
            const msg = lastErr?.message ?? 'Erro desconhecido na IA';
            const status = lastErr?.status;
            const requestId = lastErr?.requestId;
            const bodyPreview = lastErr?.bodyPreview ?? lastErr?.rawPreview;
            const code = lastErr?.code;
            const composed = `${code ? `[${code}] ` : ''}${msg}` +
                `${status ? ` (status ${status})` : ''}` +
                `${requestId ? ` [reqId=${requestId}]` : ''}` +
                `${bodyPreview ? ` :: ${String(bodyPreview).slice(0, this.RAW_PREVIEW_LIMIT)}` : ''}`;
            throw new common_1.InternalServerErrorException(composed);
        };
        if (chunks.length === 1) {
            return runSingle(chunks[0]);
        }
        const total = chunks.length;
        const parts = [];
        for (let i = 0; i < total; i++) {
            const header = `Este é o chunk ${i + 1} de ${total} de um texto maior.\n` +
                `Responda APENAS com o texto correspondente a este trecho,\n` +
                `sem repetir outros chunks, sem explicações.`;
            const chunkPrompt = `${header}\n\n${chunks[i]}`;
            const part = await runSingle(chunkPrompt, {
                chunkIndex: i,
                totalChunks: total,
            });
            if (part)
                parts.push(part);
        }
        return parts.join('\n').trim();
    }
    async generateEmbedding(input, opts) {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            throw new common_1.InternalServerErrorException('OPENAI_API_KEY não configurada no ambiente');
        }
        const model = opts?.model ?? process.env.AI_EMBEDDING_MODEL ?? 'text-embedding-3-small';
        const timeoutMs = Number(opts?.timeoutMs ?? this.DEFAULT_TIMEOUT_MS);
        const retries = Math.max(0, Number(opts?.retries ?? process.env.AI_RETRIES ?? 1));
        const headersBase = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        };
        const payload = {
            model,
            input: String(input ?? ''),
        };
        const ioAudit = await this.startAuditFile('embeddings', model, payload).catch((err) => {
            this.logger.error(`[AUDITORIA] Falha ao iniciar arquivo de IO (embeddings): ${err?.message || err}`);
            return { filePath: '', append: async () => void 0 };
        });
        const doOnce = async () => {
            const ctrl = new AbortController();
            const to = setTimeout(() => ctrl.abort(), timeoutMs);
            try {
                const res = await fetch('https://api.openai.com/v1/embeddings', {
                    method: 'POST',
                    headers: headersBase,
                    body: JSON.stringify(payload),
                    signal: ctrl.signal,
                });
                const reqId = res.headers.get('x-request-id') || undefined;
                this.logger.log(`[embeddings] model=${model} HTTP ${res.status} ${res.statusText} reqId=${reqId ?? '-'}`);
                if (!res.ok) {
                    const raw = await res.text().catch(() => '(sem corpo)');
                    const preview = raw.slice(0, this.RAW_PREVIEW_LIMIT);
                    this.logger.error(`[embeddings] body: ${preview}`);
                    const err = new Error(`embeddings falhou: ${res.status} ${res.statusText}`);
                    err.status = res.status;
                    err.requestId = reqId;
                    err.bodyPreview = preview;
                    throw err;
                }
                const data = (await res.json());
                try {
                    await ioAudit.append('Retorno: ' + JSON.stringify(data) + '\n\n');
                }
                catch (e) {
                    this.logger.error(`[AUDITORIA] Falha ao anexar retorno embeddings: ${e?.message || e}`);
                }
                const emb = data?.data?.[0]?.embedding;
                if (!Array.isArray(emb) || emb.length === 0) {
                    const e = new Error('EMPTY_EMBEDDING_OUTPUT');
                    e.code = 'EMPTY_EMBEDDING_OUTPUT';
                    e.requestId = reqId ?? data?.id;
                    throw e;
                }
                const usage = data?.usage ?? {};
                const totalTokens = usage?.total_tokens;
                try {
                    await this.aiUsage.record({
                        kind: 'embeddings',
                        model,
                        userId: opts?.userId,
                        userName: opts?.userName,
                        requestId: reqId ?? data?.id,
                        callName: opts?.callName,
                        promptTokens: totalTokens,
                        totalTokens,
                    });
                }
                catch (e) {
                    this.logger.error(`[AI_USAGE] Falha ao gravar uso (embeddings): ${e?.message || e}`);
                }
                return emb;
            }
            finally {
                clearTimeout(to);
            }
        };
        let lastErr;
        for (let i = 0; i <= retries; i++) {
            try {
                return await doOnce();
            }
            catch (e) {
                if (e?.name === 'AbortError' ||
                    String(e?.message).includes('aborted')) {
                    const err = new Error(`AI_REQUEST_TIMEOUT after ${timeoutMs} ms`);
                    err.code = 'AI_TIMEOUT';
                    lastErr = err;
                }
                else {
                    lastErr = e;
                }
                if (i < retries) {
                    const backoff = 250 * (i + 1);
                    await new Promise((r) => setTimeout(r, backoff));
                }
            }
        }
        const msg = lastErr?.message ?? 'Erro desconhecido ao gerar embedding';
        const status = lastErr?.status;
        const requestId = lastErr?.requestId;
        const bodyPreview = lastErr?.bodyPreview;
        const code = lastErr?.code;
        const composed = `${code ? `[${code}] ` : ''}${msg}` +
            `${status ? ` (status ${status})` : ''}` +
            `${requestId ? ` [reqId=${requestId}]` : ''}` +
            `${bodyPreview ? ` :: ${String(bodyPreview).slice(0, this.RAW_PREVIEW_LIMIT)}` : ''}`;
        throw new common_1.InternalServerErrorException(composed);
    }
    async runTextTransformChain(inputText, steps, defaults) {
        const original = String(inputText ?? '');
        if (!Array.isArray(steps) || steps.length === 0) {
            return original.trim();
        }
        let current = original;
        const total = steps.length;
        for (let i = 0; i < total; i++) {
            const step = steps[i];
            const tpl = String(step?.promptTemplate ?? '').trim();
            if (!tpl.length)
                continue;
            const prompt = this.applyPromptTemplate(tpl, {
                INPUT_TEXT: original,
                CURRENT_TEXT: current,
                STEP_INDEX: String(i),
                STEP_NUMBER: String(i + 1),
                TOTAL_STEPS: String(total),
            });
            const model = step.model ?? defaults?.model;
            const mergedOpts = {
                ...(defaults?.opts ?? {}),
                ...(step.opts ?? {}),
            };
            current = await this.generateStrictText(prompt, model, mergedOpts);
        }
        return String(current ?? '').trim();
    }
    async twoPassStrictText(inputText, preprocessPromptTemplate, mainPromptTemplate, cfg) {
        const preModel = cfg?.preprocessModel ??
            process.env.AI_PREPROCESS_MODEL ??
            process.env.AI_CHECKLIST_MODEL ??
            'gpt-4o-mini';
        const mainModel = cfg?.mainModel ??
            process.env.AI_MAIN_TEXT_MODEL ??
            process.env.AI_CHECKLIST_MODEL ??
            'gpt-4o';
        return this.runTextTransformChain(inputText, [
            {
                promptTemplate: preprocessPromptTemplate,
                model: preModel,
                opts: cfg?.preprocessOpts,
            },
            {
                promptTemplate: mainPromptTemplate,
                model: mainModel,
                opts: cfg?.mainOpts,
            },
        ], cfg?.defaults);
    }
    safeParseJson(s) {
        const trimmed = (s || '').trim();
        const start = trimmed.indexOf('{');
        const end = trimmed.lastIndexOf('}');
        if (start !== -1 && end !== -1 && end > start) {
            const slice = trimmed.slice(start, end + 1);
            return JSON.parse(slice);
        }
        return JSON.parse(trimmed);
    }
    msToHms(ms) {
        const s = Math.max(0, Math.floor(ms / 1000));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        return [h, m, sec].map((n) => n.toString().padStart(2, '0')).join(':');
    }
    async transcribeWithAssemblyAI(buffer, _mimeType, fileName, opts) {
        const apiKey = process.env.ASSEMBLYAI_API_KEY;
        if (!apiKey) {
            throw new common_1.InternalServerErrorException('ASSEMBLYAI_API_KEY não configurada no ambiente');
        }
        const client = new assemblyai_1.AssemblyAI({ apiKey });
        const tempDir = path.join(os.tmpdir(), `assemblyai_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
        await fs.mkdir(tempDir, { recursive: true });
        const ext = path.extname(fileName) || '.m4a';
        const tempPath = path.join(tempDir, `audio${ext}`);
        try {
            await fs.writeFile(tempPath, buffer);
            const transcript = await client.transcripts.transcribe({
                audio: tempPath,
                language_detection: true,
                speaker_labels: true,
                speech_models: ['universal-3-pro', 'universal-2'],
            });
            if (transcript.status === 'error') {
                const msg = transcript.error ?? 'Transcrição falhou';
                this.logger.warn(`[AssemblyAI] status=error: ${msg}`);
                throw new common_1.InternalServerErrorException(`AssemblyAI: ${String(msg)}`);
            }
            const utterances = transcript.utterances ?? [];
            const audioDurationMs = typeof transcript.audio_duration === 'number'
                ? transcript.audio_duration * 1000
                : 0;
            const durationSeconds = Math.round(audioDurationMs > 0 ? audioDurationMs / 1000 : 0);
            const segments = utterances.map((u, i) => ({
                id: String(i),
                startTime: this.msToHms(u.start ?? 0),
                endTime: this.msToHms(u.end ?? u.start ?? 0),
                text: (u.text ?? '').trim(),
                ...(u.speaker != null && u.speaker !== ''
                    ? { speaker: `Speaker ${u.speaker}` }
                    : {}),
            }));
            const text = transcript.text;
            if (segments.length === 0 && text && String(text).trim()) {
                segments.push({
                    id: '0',
                    startTime: '00:00:00',
                    endTime: this.msToHms(audioDurationMs || 0),
                    text: String(text).trim(),
                });
            }
            const effectiveDuration = durationSeconds > 0
                ? durationSeconds
                : segments.length
                    ? Math.max(...segments.map((s) => {
                        const [h, m, sec] = (s.endTime ?? s.startTime)
                            .split(':')
                            .map(Number);
                        return (h || 0) * 3600 + (m || 0) * 60 + (sec || 0);
                    }))
                    : 0;
            try {
                await this.aiUsage.record({
                    kind: 'transcription',
                    model: 'assemblyai-transcribe',
                    userId: opts?.userId,
                    requestId: opts?.requestId,
                    callName: opts?.callName ?? 'transcriptions.create',
                    promptTokens: effectiveDuration,
                });
            }
            catch (e) {
                this.logger.error(`[AI_USAGE] Falha ao gravar uso AssemblyAI: ${e?.message || e}`);
            }
            this.logger.log(`[AssemblyAI] Transcrição concluída: ${segments.length} segmentos`);
            return {
                segments,
                durationSeconds: effectiveDuration,
                model: 'assemblyai-transcribe',
            };
        }
        finally {
            try {
                await fs.rm(tempDir, { recursive: true, force: true });
            }
            catch {
            }
        }
    }
};
exports.AiOrchestratorService = AiOrchestratorService;
exports.AiOrchestratorService = AiOrchestratorService = AiOrchestratorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ai_usage_service_1.AiUsageService])
], AiOrchestratorService);
//# sourceMappingURL=ai-orchestrator.service.js.map