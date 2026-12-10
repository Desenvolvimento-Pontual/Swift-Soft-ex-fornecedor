"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiUsageService = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("../_common/redis/redis.service");
const ai_model_pricing_config_1 = require("./ai-model-pricing.config");
let AiUsageService = class AiUsageService {
    constructor(redis) {
        this.redis = redis;
        this.KEY_PREFIX = 'ai:usage:';
        this.ALL_IDS_KEY = 'ai:usage:all';
        this.MODELS_KEY = 'ai:usage:models:all';
        this.USERS_KEY = 'ai:usage:users:all';
    }
    getKey(id) {
        return `${this.KEY_PREFIX}${id}`;
    }
    modelIndexKey(model) {
        return `ai:usage:model:${model}`;
    }
    userIndexKey(userId) {
        return `ai:usage:user:${userId}`;
    }
    kindIndexKey(kind) {
        return `ai:usage:kind:${kind}`;
    }
    aggGlobalKey() {
        return `ai:usage:agg:global`;
    }
    aggModelKey(model) {
        return `ai:usage:agg:model:${model}`;
    }
    aggUserKey(userId) {
        return `ai:usage:agg:user:${userId}`;
    }
    aggModelUserKey(model, userId) {
        return `ai:usage:agg:modeluser:${model}:${userId}`;
    }
    makeId() {
        const ts = Date.now();
        const rnd = Math.random().toString(16).slice(2, 10);
        return `${ts}-${rnd}`;
    }
    async getJsonArray(key) {
        const raw = await this.redis.get(key);
        return raw ? JSON.parse(raw) : [];
    }
    async pushUnique(key, value) {
        if (!value)
            return;
        const arr = await this.getJsonArray(key);
        if (!arr.includes(value)) {
            arr.push(value);
            await this.redis.set(key, JSON.stringify(arr));
        }
    }
    async pushId(key, id) {
        if (!id)
            return;
        const arr = await this.getJsonArray(key);
        arr.push(id);
        await this.redis.set(key, JSON.stringify(arr));
    }
    async readAgg(key) {
        const raw = await this.redis.get(key);
        if (raw) {
            const agg = JSON.parse(raw);
            if (agg.costUsd === undefined) {
            }
            return agg;
        }
        const now = new Date().toISOString();
        return {
            calls: 0,
            promptTokens: 0,
            completionTokens: 0,
            cachedTokens: 0,
            totalTokens: 0,
            updatedAt: now,
        };
    }
    async bumpAgg(key, delta) {
        const cur = await this.readAgg(key);
        const next = {
            calls: cur.calls + (delta.calls ?? 0),
            promptTokens: cur.promptTokens + (delta.promptTokens ?? 0),
            completionTokens: cur.completionTokens + (delta.completionTokens ?? 0),
            cachedTokens: cur.cachedTokens + (delta.cachedTokens ?? 0),
            totalTokens: cur.totalTokens + (delta.totalTokens ?? 0),
            updatedAt: new Date().toISOString(),
        };
        await this.redis.set(key, JSON.stringify(next));
    }
    async record(params) {
        const id = this.makeId();
        const now = new Date().toISOString();
        const rec = {
            id,
            kind: params.kind,
            model: params.model,
            userId: params.userId,
            userName: params.userName,
            requestId: params.requestId,
            callName: params.callName,
            promptTokens: params.promptTokens,
            completionTokens: params.completionTokens,
            cachedTokens: params.cachedTokens,
            totalTokens: params.totalTokens,
            createdAt: now,
        };
        await this.redis.set(this.getKey(id), JSON.stringify(rec));
        await this.pushId(this.ALL_IDS_KEY, id);
        await this.pushId(this.kindIndexKey(params.kind), id);
        await this.pushId(this.modelIndexKey(params.model), id);
        if (params.userId)
            await this.pushId(this.userIndexKey(params.userId), id);
        await this.pushUnique(this.MODELS_KEY, params.model);
        if (params.userId)
            await this.pushUnique(this.USERS_KEY, params.userId);
        const delta = {
            calls: 1,
            promptTokens: params.promptTokens ?? 0,
            completionTokens: params.completionTokens ?? 0,
            cachedTokens: params.cachedTokens ?? 0,
            totalTokens: params.totalTokens ?? 0,
        };
        await this.bumpAgg(this.aggGlobalKey(), delta);
        await this.bumpAgg(this.aggModelKey(params.model), delta);
        if (params.userId)
            await this.bumpAgg(this.aggUserKey(params.userId), delta);
        if (params.userId)
            await this.bumpAgg(this.aggModelUserKey(params.model, params.userId), delta);
        return rec;
    }
    async findAll(query) {
        const limit = query.limit ?? 50;
        const offset = query.offset ?? 0;
        const order = query.order ?? 'desc';
        let ids = [];
        if (query.model && query.userId) {
            const byModel = await this.getJsonArray(this.modelIndexKey(query.model));
            const byUser = await this.getJsonArray(this.userIndexKey(query.userId));
            const userSet = new Set(byUser);
            ids = byModel.filter((id) => userSet.has(id));
        }
        else if (query.model) {
            ids = await this.getJsonArray(this.modelIndexKey(query.model));
        }
        else if (query.userId) {
            ids = await this.getJsonArray(this.userIndexKey(query.userId));
        }
        else if (query.kind) {
            ids = await this.getJsonArray(this.kindIndexKey(query.kind));
        }
        else {
            ids = await this.getJsonArray(this.ALL_IDS_KEY);
        }
        const filtered = [];
        for (const id of ids) {
            const raw = await this.redis.get(this.getKey(id));
            if (!raw)
                continue;
            const rec = JSON.parse(raw);
            if (query.from && rec.createdAt < query.from)
                continue;
            if (query.to && rec.createdAt > query.to)
                continue;
            if (query.kind && rec.kind !== query.kind)
                continue;
            const cost = (0, ai_model_pricing_config_1.calculateModelCost)(rec.model, rec.promptTokens, rec.completionTokens, rec.cachedTokens);
            filtered.push({
                ...rec,
                costUsd: cost,
            });
        }
        const ordered = order === 'desc' ? [...filtered].reverse() : [...filtered];
        const pageItems = ordered.slice(offset, offset + limit);
        const totals = filtered.reduce((acc, rec) => {
            acc.calls += 1;
            acc.promptTokens += rec.promptTokens ?? 0;
            acc.completionTokens += rec.completionTokens ?? 0;
            acc.cachedTokens += rec.cachedTokens ?? 0;
            const totalTokens = rec.totalTokens ??
                (rec.promptTokens ?? 0) + (rec.completionTokens ?? 0);
            acc.totalTokens += totalTokens;
            acc.costUsd += rec.costUsd ?? 0;
            return acc;
        }, {
            calls: 0,
            promptTokens: 0,
            completionTokens: 0,
            cachedTokens: 0,
            totalTokens: 0,
            costUsd: 0,
        });
        return {
            total: filtered.length,
            limit,
            offset,
            order,
            totalCostUsd: totals.costUsd,
            calls: totals.calls,
            promptTokens: totals.promptTokens,
            completionTokens: totals.completionTokens,
            cachedTokens: totals.cachedTokens,
            totalTokens: totals.totalTokens,
            costUsd: totals.costUsd,
            items: pageItems,
        };
    }
    calculateAggCost(agg, model) {
        if (!model)
            return 0;
        return (0, ai_model_pricing_config_1.calculateModelCost)(model, agg.promptTokens, agg.completionTokens, agg.cachedTokens);
    }
    async calculateGlobalCost() {
        const models = await this.getJsonArray(this.MODELS_KEY);
        let totalCost = 0;
        for (const m of models) {
            const agg = await this.readAgg(this.aggModelKey(m));
            totalCost += this.calculateAggCost(agg, m);
        }
        return totalCost;
    }
    async summary(query) {
        const global = await this.readAgg(this.aggGlobalKey());
        const globalCost = await this.calculateGlobalCost();
        if (query.model && query.userId) {
            const model = await this.readAgg(this.aggModelKey(query.model));
            const user = await this.readAgg(this.aggUserKey(query.userId));
            const modelUser = await this.readAgg(this.aggModelUserKey(query.model, query.userId));
            const modelCost = this.calculateAggCost(model, query.model);
            const modelUserCost = this.calculateAggCost(modelUser, query.model);
            return {
                global: {
                    ...global,
                    costUsd: globalCost,
                },
                model: { key: query.model, ...model, costUsd: modelCost },
                user: { key: query.userId, ...user, costUsd: 0 },
                modelUser: {
                    model: query.model,
                    userId: query.userId,
                    ...modelUser,
                    costUsd: modelUserCost,
                },
            };
        }
        if (query.model) {
            const model = await this.readAgg(this.aggModelKey(query.model));
            const modelCost = this.calculateAggCost(model, query.model);
            return {
                global: {
                    ...global,
                    costUsd: globalCost,
                },
                model: { key: query.model, ...model, costUsd: modelCost },
            };
        }
        if (query.userId) {
            const user = await this.readAgg(this.aggUserKey(query.userId));
            return {
                global: {
                    ...global,
                    costUsd: globalCost,
                },
                user: { key: query.userId, ...user, costUsd: 0 },
            };
        }
        const models = await this.getJsonArray(this.MODELS_KEY);
        const users = await this.getJsonArray(this.USERS_KEY);
        const byModel = [];
        for (const m of models) {
            const agg = await this.readAgg(this.aggModelKey(m));
            const cost = this.calculateAggCost(agg, m);
            byModel.push({ model: m, ...agg, costUsd: cost });
        }
        byModel.sort((a, b) => b.totalTokens - a.totalTokens);
        const byUser = [];
        for (const u of users) {
            const agg = await this.readAgg(this.aggUserKey(u));
            byUser.push({ userId: u, ...agg, costUsd: 0 });
        }
        byUser.sort((a, b) => b.totalTokens - a.totalTokens);
        return {
            global: {
                ...global,
                costUsd: globalCost,
            },
            byModel: byModel.slice(0, query.topModels ?? 10),
            byUser: byUser.slice(0, query.topUsers ?? 10),
        };
    }
};
exports.AiUsageService = AiUsageService;
exports.AiUsageService = AiUsageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], AiUsageService);
//# sourceMappingURL=ai-usage.service.js.map