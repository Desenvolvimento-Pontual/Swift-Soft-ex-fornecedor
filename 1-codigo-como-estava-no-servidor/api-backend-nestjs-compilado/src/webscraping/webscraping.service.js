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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var WebscrapingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebscrapingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const axios_1 = __importDefault(require("axios"));
const cheerio = __importStar(require("cheerio"));
const redis_service_1 = require("../_common/redis/redis.service");
const realtime_service_1 = require("../_common/realtime/realtime.service");
const INVESTING_BASE_URL = 'https://br.investing.com';
const INVESTING_LATEST_NEWS_URL = `${INVESTING_BASE_URL}/news/latest-news`;
const investing_asset_history_entity_1 = require("./investing-asset-history.entity");
const investing_asset_current_entity_1 = require("./investing-asset-current.entity");
const ASSETS = [
    {
        id: 'heating_oil',
        name: 'Óleo de Aquecimento',
        url: 'https://br.investing.com/commodities/heating-oil',
        historicalUrl: 'https://br.investing.com/commodities/heating-oil-historical-data',
    },
    {
        id: 'gasoline_rbob',
        name: 'Gasolina RBOB',
        url: 'https://br.investing.com/commodities/gasoline-rbob',
        historicalUrl: 'https://br.investing.com/commodities/gasoline-rbob-historical-data',
    },
    {
        id: 'usd_brl',
        name: 'Dólar EUA/Real Brasil',
        url: 'https://br.investing.com/currencies/usd-brl',
        historicalUrl: 'https://br.investing.com/currencies/usd-brl-historical-data',
    },
    {
        id: 'brent',
        name: 'Petróleo Brent',
        url: 'https://br.investing.com/commodities/brent-oil',
        historicalUrl: 'https://br.investing.com/commodities/brent-oil-historical-data',
    },
    {
        id: 'wti',
        name: 'Petróleo WTI',
        url: 'https://br.investing.com/commodities/crude-oil',
        historicalUrl: 'https://br.investing.com/commodities/crude-oil-historical-data',
    },
    {
        id: 'soybean_oil_chicago',
        name: 'Óleo de Soja Chicago',
        url: 'https://br.investing.com/commodities/us-soybean-oil',
        historicalUrl: 'https://br.investing.com/commodities/us-soybean-oil-historical-data',
    },
];
async function fetchHtml(url) {
    const response = await axios_1.default.get(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            Referer: INVESTING_BASE_URL,
        },
    });
    return response.data;
}
function extractPriceFromText(fullText) {
    if (!fullText)
        return null;
    const normalized = fullText.replace(/\s+/g, ' ');
    const match = normalized.match(/O preço [^.]* hoje é ([0-9.,]+)/i);
    if (!match)
        return null;
    const raw = match[1];
    const numeric = parseFloat(raw.replace(/\./g, '').replace(',', '.'));
    if (Number.isNaN(numeric))
        return null;
    return {
        raw,
        value: numeric,
    };
}
function extractAssetSummary(fullText) {
    if (!fullText) {
        return null;
    }
    const normalized = fullText.replace(/\s+/g, ' ');
    const mainMatch = normalized.match(/([0-9.,]+)\s+([+-][0-9.,]+)\(\s*([-0-9.,]+)%\s*\)\s+Dados atuais·([0-9:]{5,8})/i);
    const dailyRangeMatch = normalized.match(/Var\. Diária\s*([0-9.,]+)\s*-\s*([0-9.,]+)/i);
    const prevCloseMatch = normalized.match(/Fechamento Anterior\s*([0-9.,]+)/i);
    const openMatch = normalized.match(/Abertura\s*([0-9.,]+)/i);
    const volumeMatch = normalized.match(/Volume\s*([0-9.,KkMm]+)\b/);
    const codeMatch = normalized.match(/Código Base\s*([A-Z0-9]+)/i);
    const parseNumber = (value) => {
        if (!value)
            return null;
        const cleaned = value.replace(/\./g, '').replace(',', '.');
        const num = parseFloat(cleaned);
        return Number.isNaN(num) ? null : num;
    };
    const parseVolume = (value) => {
        if (!value)
            return null;
        const match = value.match(/([0-9.,]+)\s*([KkMm])?/);
        if (!match)
            return null;
        const base = parseNumber(match[1]);
        if (base == null)
            return null;
        const suffix = match[2]?.toLowerCase();
        if (suffix === 'k')
            return base * 1_000;
        if (suffix === 'm')
            return base * 1_000_000;
        return base;
    };
    const last = mainMatch ? parseNumber(mainMatch[1]) : null;
    const change = mainMatch ? parseNumber(mainMatch[2]) : null;
    const changePct = mainMatch ? parseNumber(mainMatch[3]) : null;
    const time = mainMatch ? mainMatch[4] : null;
    const low = dailyRangeMatch ? parseNumber(dailyRangeMatch[1]) : null;
    const high = dailyRangeMatch ? parseNumber(dailyRangeMatch[2]) : null;
    const previousClose = prevCloseMatch ? parseNumber(prevCloseMatch[1]) : null;
    const open = openMatch ? parseNumber(openMatch[1]) : null;
    const volume = volumeMatch ? parseVolume(volumeMatch[1]) : null;
    const code = codeMatch ? codeMatch[1] : null;
    return {
        code,
        last,
        open,
        high,
        low,
        previousClose,
        change,
        changePct,
        volume,
        time,
    };
}
async function scrapeLatestNews() {
    const seenHrefs = new Set();
    const news = [];
    const loadFinanceSectionFromHome = async () => {
        const html = await fetchHtml(INVESTING_BASE_URL);
        const $ = cheerio.load(html);
        const section = $('[data-test="featured-news"]').first();
        if (!section.length)
            return;
        const mainItem = section
            .find('[data-test="featured-news-main-item"]')
            .first();
        if (mainItem.length) {
            const mainLink = mainItem
                .find('[data-test="featured-news-main-item-title"]')
                .first();
            const href = mainLink.attr('href');
            const title = mainLink.text().trim();
            if (href && title && title.length > 0 && !seenHrefs.has(href)) {
                seenHrefs.add(href);
                const fullUrl = href.startsWith('http') || href.startsWith('https')
                    ? href
                    : INVESTING_BASE_URL + href;
                const img = mainItem
                    .find('[data-test="featured-news-main-item-image-tag"]')
                    .first();
                const rawSrc = img.attr('src');
                let imageUrl = null;
                if (rawSrc) {
                    if (rawSrc.startsWith('http://') || rawSrc.startsWith('https://')) {
                        imageUrl = rawSrc;
                    }
                    else if (rawSrc.startsWith('//')) {
                        imageUrl = `https:${rawSrc}`;
                    }
                    else if (rawSrc.startsWith('/')) {
                        imageUrl = `${INVESTING_BASE_URL}${rawSrc}`;
                    }
                    else {
                        imageUrl = rawSrc;
                    }
                }
                news.push({ title, url: fullUrl, imageUrl });
            }
        }
        section.find('[data-test^="featured-news-list-item-"]').each((_, el) => {
            if (news.length >= 10)
                return;
            const elem = $(el);
            const link = elem
                .find('[data-test^="featured-news-list-item-title-"]')
                .first();
            const href = link.attr('href');
            const title = link.text().trim();
            if (!href || seenHrefs.has(href))
                return;
            if (!title || title.length < 20)
                return;
            seenHrefs.add(href);
            const fullUrl = href.startsWith('http') || href.startsWith('https')
                ? href
                : INVESTING_BASE_URL + href;
            const img = elem
                .find('[data-test^="featured-news-list-item-image-"]')
                .first();
            const rawSrc = img.attr('src');
            let imageUrl = null;
            if (rawSrc) {
                if (rawSrc.startsWith('http://') || rawSrc.startsWith('https://')) {
                    imageUrl = rawSrc;
                }
                else if (rawSrc.startsWith('//')) {
                    imageUrl = `https:${rawSrc}`;
                }
                else if (rawSrc.startsWith('/')) {
                    imageUrl = `${INVESTING_BASE_URL}${rawSrc}`;
                }
                else {
                    imageUrl = rawSrc;
                }
            }
            news.push({ title, url: fullUrl, imageUrl });
        });
    };
    const loadAndParseGeneric = async (url) => {
        const html = await fetchHtml(url);
        const $ = cheerio.load(html);
        $('a[href*="/news/"]').each((_, el) => {
            if (news.length >= 10)
                return;
            const elem = $(el);
            const href = elem.attr('href');
            const title = elem.text().trim();
            if (!href || seenHrefs.has(href))
                return;
            if (!title || title.length < 20)
                return;
            seenHrefs.add(href);
            const fullUrl = href.startsWith('http') || href.startsWith('https')
                ? href
                : INVESTING_BASE_URL + href;
            const containers = elem
                .parentsUntil('body')
                .addBack()
                .filter((_i, node) => $(node).is('article, .articleItem, .js-article-item, .largeTitle, .textDiv, .news-item, .item'));
            let rawSrc;
            containers.each((_i, node) => {
                if (rawSrc)
                    return;
                const container = $(node);
                const imgDataSrc = container.find('img[data-src]').first();
                if (imgDataSrc.length) {
                    rawSrc = imgDataSrc.attr('data-src') || undefined;
                    return;
                }
                const imgSrc = container.find('img[src]').first();
                if (imgSrc.length) {
                    rawSrc = imgSrc.attr('src') || undefined;
                    return;
                }
            });
            if (!rawSrc) {
                const prevImg = elem.prevAll('img[data-src], img[src]').first();
                if (prevImg.length) {
                    rawSrc = prevImg.attr('data-src') || prevImg.attr('src') || undefined;
                }
            }
            let imageUrl = null;
            if (rawSrc) {
                if (rawSrc.startsWith('http://') || rawSrc.startsWith('https://')) {
                    imageUrl = rawSrc;
                }
                else if (rawSrc.startsWith('//')) {
                    imageUrl = `https:${rawSrc}`;
                }
                else if (rawSrc.startsWith('/')) {
                    imageUrl = `${INVESTING_BASE_URL}${rawSrc}`;
                }
                else {
                    imageUrl = rawSrc;
                }
            }
            news.push({ title, url: fullUrl, imageUrl });
        });
    };
    try {
        await loadFinanceSectionFromHome();
        if (news.length >= 10) {
            return news;
        }
        await loadAndParseGeneric(INVESTING_LATEST_NEWS_URL);
    }
    catch {
        try {
            await loadAndParseGeneric(INVESTING_BASE_URL);
        }
        catch {
            return [];
        }
    }
    return news;
}
async function scrapeAssetFromRealtime(asset) {
    try {
        const html = await fetchHtml(asset.url);
        const $ = cheerio.load(html);
        const fullText = $('body').text();
        const parseNumber = (value) => {
            if (!value)
                return null;
            const cleaned = value
                .replace(/[()+%\s]/g, '')
                .replace(/\./g, '')
                .replace(',', '.');
            const num = parseFloat(cleaned);
            return Number.isNaN(num) ? null : num;
        };
        const lastText = $('[data-test="instrument-price-last"]')
            .first()
            .text()
            .trim();
        const changeText = $('[data-test="instrument-price-change"]')
            .first()
            .text()
            .trim();
        const changePctText = $('[data-test="instrument-price-change-percent"]')
            .first()
            .text()
            .trim();
        const domLast = parseNumber(lastText);
        const domChange = parseNumber(changeText);
        const domChangePct = parseNumber(changePctText);
        const domChangePctFraction = domChangePct == null ? null : domChangePct / 100;
        let price = extractPriceFromText(fullText);
        let summary = extractAssetSummary(fullText);
        if (domLast != null || domChange != null || domChangePct != null) {
            summary = {
                code: summary?.code ?? null,
                last: domLast ?? summary?.last ?? null,
                open: summary?.open ?? null,
                high: summary?.high ?? null,
                low: summary?.low ?? null,
                previousClose: summary?.previousClose ?? null,
                change: domChange ?? summary?.change ?? null,
                changePct: domChangePctFraction ?? summary?.changePct ?? null,
                volume: summary?.volume ?? null,
                time: summary?.time ?? null,
            };
            if (!price && domLast != null) {
                price = {
                    raw: lastText,
                    value: domLast,
                };
            }
        }
        return {
            id: asset.id,
            name: asset.name,
            url: asset.url,
            price: price ? price.value : null,
            priceText: price ? price.raw : null,
            lastText: lastText || (price ? price.raw : null),
            changeText: changeText || null,
            changePctText: changePctText || null,
            code: summary?.code ?? null,
            last: summary?.last ?? null,
            open: summary?.open ?? null,
            high: summary?.high ?? null,
            low: summary?.low ?? null,
            previousClose: summary?.previousClose ?? null,
            change: summary?.change ?? null,
            changePct: summary?.changePct ?? null,
            volume: summary?.volume ?? null,
            time: summary?.time ?? null,
        };
    }
    catch (error) {
        return {
            id: asset.id,
            name: asset.name,
            url: asset.url,
            price: null,
            priceText: null,
            lastText: null,
            changeText: null,
            changePctText: null,
            code: null,
            last: null,
            open: null,
            high: null,
            low: null,
            previousClose: null,
            change: null,
            changePct: null,
            volume: null,
            time: null,
            error: error?.message ?? 'Erro ao raspar ativo',
        };
    }
}
async function scrapeAssetFromHistorical(asset) {
    try {
        const html = await fetchHtml(asset.historicalUrl ?? asset.url);
        const $ = cheerio.load(html);
        let headers = [];
        let bodyFirstRow = null;
        $('table').each((_tIdx, tableEl) => {
            if (bodyFirstRow)
                return;
            const headerRow = $(tableEl).find('thead tr').first();
            if (!headerRow.length)
                return;
            const currentHeaders = headerRow
                .find('th')
                .map((_i, el) => $(el).text().trim().toLowerCase())
                .get();
            if (!currentHeaders.length)
                return;
            const hasDate = currentHeaders.some((h) => h.startsWith('data'));
            const hasLast = currentHeaders.some((h) => h.startsWith('último') || h.startsWith('ultimo'));
            if (hasDate && hasLast) {
                headers = currentHeaders;
                const firstRow = $(tableEl).find('tbody tr').first();
                if (firstRow.length) {
                    bodyFirstRow = firstRow;
                }
            }
        });
        if (!bodyFirstRow) {
            const headerRow = $('table thead tr').first();
            headers = headerRow
                .find('th')
                .map((_i, el) => $(el).text().trim().toLowerCase())
                .get();
            bodyFirstRow = $('table tbody tr').first();
        }
        if (!bodyFirstRow.length || headers.length === 0) {
            return null;
        }
        const cols = bodyFirstRow
            .find('td')
            .map((_i, el) => $(el).text().trim())
            .get();
        const getByHeader = (name) => {
            const idx = headers.findIndex((h) => h.startsWith(name.toLowerCase()));
            if (idx === -1 || idx >= cols.length)
                return null;
            return cols[idx];
        };
        const parseNumber = (value) => {
            if (!value)
                return null;
            const cleaned = value
                .replace(/\./g, '')
                .replace(',', '.')
                .replace(/[%\s]/g, '');
            const num = parseFloat(cleaned);
            return Number.isNaN(num) ? null : num;
        };
        const parseVolume = (value) => {
            if (!value)
                return null;
            const match = value.match(/([0-9.,]+)\s*([KkMm])?/);
            if (!match)
                return null;
            const base = parseNumber(match[1]);
            if (base == null)
                return null;
            const suffix = match[2]?.toLowerCase();
            if (suffix === 'k')
                return base * 1_000;
            if (suffix === 'm')
                return base * 1_000_000;
            return base;
        };
        const dateRaw = getByHeader('data');
        const lastRaw = getByHeader('último');
        const openRaw = getByHeader('abertura');
        const highRaw = getByHeader('máxima');
        const lowRaw = getByHeader('mínima');
        const volumeRaw = getByHeader('vol');
        const changePctRaw = getByHeader('var');
        const dateParts = dateRaw ? dateRaw.split('.') : [];
        const date = dateParts.length === 3
            ? `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`
            : null;
        return {
            id: asset.id,
            name: asset.name,
            url: asset.url,
            date,
            last: parseNumber(lastRaw),
            open: parseNumber(openRaw),
            high: parseNumber(highRaw),
            low: parseNumber(lowRaw),
            volume: parseVolume(volumeRaw),
            changePct: parseNumber(changePctRaw),
        };
    }
    catch (error) {
        return {
            id: asset.id,
            name: asset.name,
            url: asset.url,
            date: null,
            last: null,
            open: null,
            high: null,
            low: null,
            volume: null,
            changePct: null,
            error: error?.message ?? 'Erro ao raspar dados históricos do ativo',
        };
    }
}
async function scrapeAssetCombined(asset) {
    const hist = await scrapeAssetFromHistorical(asset);
    if (hist && hist.last != null) {
        return hist;
    }
    const rt = await scrapeAssetFromRealtime(asset);
    return {
        ...rt,
        date: hist?.date ?? null,
    };
}
async function scrapeInvesting() {
    const [news, assets] = await Promise.all([
        scrapeLatestNews(),
        Promise.all(ASSETS.map((a) => scrapeAssetCombined(a))),
    ]);
    return {
        source: INVESTING_BASE_URL,
        scrapedAt: new Date().toISOString(),
        news,
        assets,
    };
}
let WebscrapingService = WebscrapingService_1 = class WebscrapingService {
    constructor(historyRepo, currentRepo, redisService, realtime) {
        this.historyRepo = historyRepo;
        this.currentRepo = currentRepo;
        this.redisService = redisService;
        this.realtime = realtime;
        this.logger = new common_1.Logger(WebscrapingService_1.name);
        this.redisSnapshotKey = 'investing:snapshot:v1';
        this.redisSnapshotTtlSeconds = 90;
        this.redisCurrentKey = 'investing:current:v1';
        this.redisCurrentTtlSeconds = 90;
        this.lastSnapshot = null;
        this.history = [];
        this.isRefreshing = false;
        this.isRefreshingCurrent = false;
        this.refreshIntervalMs = 60_000;
        this.maxHistoryEntries = 60;
        void this.refreshNow();
        setInterval(() => {
            void this.refreshNow();
        }, this.refreshIntervalMs);
    }
    async scrapeInvestingCurrentDirect() {
        const assets = await Promise.all(ASSETS.map((a) => scrapeAssetFromRealtime(a)));
        return {
            source: INVESTING_BASE_URL,
            scrapedAt: new Date().toISOString(),
            assets,
        };
    }
    async refreshInvestingCurrentNow() {
        if (this.isRefreshingCurrent)
            return;
        this.isRefreshingCurrent = true;
        try {
            const snapshot = await this.scrapeInvestingCurrentDirect();
            try {
                if (Array.isArray(snapshot.assets)) {
                    for (const asset of snapshot.assets) {
                        this.logger.log(`[InvestingCurrent] ${asset.id} (${asset.name}) - lastText=${asset.lastText} price=${asset.price ?? null}`);
                    }
                }
            }
            catch {
            }
            try {
                await this.redisService.set(this.redisCurrentKey, JSON.stringify(snapshot), this.redisCurrentTtlSeconds);
            }
            catch (err) {
                this.logger.warn(`Falha ao salvar dados atuais no Redis: ${err?.message ?? err}`);
            }
            try {
                this.realtime.emitToAll('investing:current:update', {
                    type: 'investing-current-update',
                    payload: snapshot,
                });
            }
            catch (err) {
                this.logger.warn(`Falha ao emitir dados atuais em tempo real: ${err?.message ?? err}`);
            }
        }
        finally {
            this.isRefreshingCurrent = false;
        }
    }
    async refreshNow() {
        if (this.isRefreshing)
            return;
        this.isRefreshing = true;
        try {
            const snapshot = await scrapeInvesting();
            this.lastSnapshot = snapshot;
            try {
                await this.redisService.set(this.redisSnapshotKey, JSON.stringify(snapshot), this.redisSnapshotTtlSeconds);
            }
            catch (err) {
                this.logger.warn(`Falha ao salvar snapshot no Redis: ${err?.message ?? err}`);
            }
            try {
                this.realtime.emitToAll('investing:update', {
                    type: 'investing-update',
                    payload: snapshot,
                });
            }
            catch (err) {
                this.logger.warn(`Falha ao emitir update em tempo real: ${err?.message ?? err}`);
            }
            if (snapshot.assets?.length) {
                for (const asset of snapshot.assets) {
                    if (!asset.date)
                        continue;
                    await this.historyRepo
                        .createQueryBuilder()
                        .insert()
                        .into(investing_asset_history_entity_1.InvestingAssetHistory)
                        .values({
                        assetId: asset.id,
                        assetName: asset.name,
                        assetUrl: asset.url,
                        date: asset.date,
                        last: asset.last ?? null,
                        open: asset.open ?? null,
                        high: asset.high ?? null,
                        low: asset.low ?? null,
                        volume: asset.volume ?? null,
                        changePct: asset.changePct ?? null,
                    })
                        .orIgnore()
                        .execute();
                }
            }
            this.history.push(snapshot);
            if (this.history.length > this.maxHistoryEntries) {
                this.history.splice(0, this.history.length - this.maxHistoryEntries);
            }
        }
        catch {
        }
        finally {
            this.isRefreshing = false;
        }
    }
    async ensureSnapshot() {
        if (this.lastSnapshot) {
            return;
        }
        try {
            const raw = await this.redisService.get(this.redisSnapshotKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                this.lastSnapshot = parsed;
                this.history.push(parsed);
                if (this.history.length > this.maxHistoryEntries) {
                    this.history.splice(0, this.history.length - this.maxHistoryEntries);
                }
                return;
            }
        }
        catch (err) {
            this.logger.warn(`Falha ao carregar snapshot do Redis: ${err?.message ?? err}`);
        }
        await this.refreshNow();
        if (!this.lastSnapshot) {
            const snapshot = await scrapeInvesting();
            this.lastSnapshot = snapshot;
            this.history.push(snapshot);
            if (this.history.length > this.maxHistoryEntries) {
                this.history.splice(0, this.history.length - this.maxHistoryEntries);
            }
            try {
                await this.redisService.set(this.redisSnapshotKey, JSON.stringify(snapshot), this.redisSnapshotTtlSeconds);
            }
            catch {
            }
        }
    }
    async getInvestingAll() {
        await this.ensureSnapshot();
        let current = null;
        try {
            const raw = await this.redisService.get(this.redisCurrentKey);
            if (raw) {
                current = JSON.parse(raw);
            }
        }
        catch (err) {
            this.logger.warn(`Falha ao carregar dados atuais do Redis em getInvestingAll: ${err?.message ?? err}`);
        }
        return {
            ...this.lastSnapshot,
            current,
        };
    }
    async getInvestingCurrent() {
        try {
            const raw = await this.redisService.get(this.redisCurrentKey);
            if (raw)
                return JSON.parse(raw);
        }
        catch (err) {
            this.logger.warn(`Falha ao ler dados atuais do Redis: ${err?.message ?? err}`);
        }
        await this.refreshInvestingCurrentNow();
        try {
            const raw = await this.redisService.get(this.redisCurrentKey);
            if (raw)
                return JSON.parse(raw);
        }
        catch { }
        const assets = await Promise.all(ASSETS.map((a) => scrapeAssetFromRealtime(a)));
        return {
            source: INVESTING_BASE_URL,
            scrapedAt: new Date().toISOString(),
            assets,
        };
    }
    async getInvestingNews(limit) {
        await this.ensureSnapshot();
        if (!this.lastSnapshot)
            return [];
        if (!limit || !Number.isFinite(limit)) {
            return this.lastSnapshot.news;
        }
        return this.lastSnapshot.news.slice(0, limit);
    }
    async getInvestingAssets() {
        await this.ensureSnapshot();
        return this.lastSnapshot?.assets ?? [];
    }
    async getInvestingAssetById(id) {
        await this.ensureSnapshot();
        if (!this.lastSnapshot)
            return null;
        return (this.lastSnapshot.assets.find((asset) => asset.id === id) ?? null);
    }
    async getInvestingCurrentHistory(options) {
        const qb = this.currentRepo
            .createQueryBuilder('c')
            .orderBy('c.recordedAt', 'DESC');
        if (options?.assetId) {
            qb.andWhere('c.assetId = :assetId', { assetId: options.assetId });
        }
        if (options?.limit && Number.isFinite(options.limit) && options.limit > 0) {
            qb.limit(options.limit);
        }
        return qb.getMany();
    }
};
exports.WebscrapingService = WebscrapingService;
exports.WebscrapingService = WebscrapingService = WebscrapingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(investing_asset_history_entity_1.InvestingAssetHistory)),
    __param(1, (0, typeorm_1.InjectRepository)(investing_asset_current_entity_1.InvestingAssetCurrent)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        redis_service_1.RedisService,
        realtime_service_1.RealtimeService])
], WebscrapingService);
//# sourceMappingURL=webscraping.service.js.map