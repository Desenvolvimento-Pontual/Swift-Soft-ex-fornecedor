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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NegotiationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const negotiation_entity_1 = require("./negotiation.entity");
const negotiation_market_indicators_snapshot_entity_1 = require("./negotiation-market-indicators-snapshot.entity");
const redis_service_1 = require("../../_common/redis/redis.service");
const audit_service_1 = require("../../audit/audit.service");
const user_entity_1 = require("../users/user.entity");
const movements_service_1 = require("../../logistics/storage/movements/movements.service");
const negotiation_stock_contract_1 = require("../../logistics/storage/contracts/negotiation-stock.contract");
const orders_service_1 = require("../../logistics/orders/orders.service");
const product_entity_1 = require("../products/product.entity");
const address_entity_1 = require("../customers/entities/address.entity");
const crm_goal_entity_1 = require("../crm-goals/entities/crm-goal.entity");
const SCREEN_ASSET_KEYS = ['NYF', 'GPR', 'LCO', 'CL', 'ZL', 'usd_brl'];
const INVESTING_ID_BY_SCREEN_ASSET = {
    NYF: 'heating_oil',
    GPR: 'gasoline_rbob',
    LCO: 'wti',
    CL: 'brent',
    ZL: 'soybean_oil_chicago',
    usd_brl: 'usd_brl',
};
let NegotiationsService = class NegotiationsService {
    constructor(repo, userRepo, productRepo, addressRepo, crmGoalRepo, audit, redis, storageMovementsService, ordersService, marketSnapshotRepo) {
        this.repo = repo;
        this.userRepo = userRepo;
        this.productRepo = productRepo;
        this.addressRepo = addressRepo;
        this.crmGoalRepo = crmGoalRepo;
        this.audit = audit;
        this.redis = redis;
        this.storageMovementsService = storageMovementsService;
        this.ordersService = ordersService;
        this.marketSnapshotRepo = marketSnapshotRepo;
        this.redisCurrentKey = 'investing:current:v1';
    }
    shouldGenerateOrder(negotiation) {
        const payload = negotiation.payload && typeof negotiation.payload === 'object'
            ? negotiation.payload
            : {};
        return payload.isWon === true;
    }
    asNumber(value) {
        if (typeof value === 'number')
            return Number.isFinite(value) ? value : null;
        if (typeof value === 'string' && value.trim()) {
            const raw = value.trim();
            const normalized = raw.includes(',') && raw.includes('.')
                ? raw.replace(/\./g, '').replace(',', '.')
                : raw.includes(',')
                    ? raw.replace(',', '.')
                    : raw;
            const parsed = Number(normalized);
            return Number.isFinite(parsed) ? parsed : null;
        }
        return null;
    }
    firstNumeric(payload, keys) {
        for (const key of keys) {
            const val = this.asNumber(payload[key]);
            if (val !== null)
                return val;
        }
        return null;
    }
    resolveVolumeFromPayload(payload) {
        const stock = (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(payload);
        if (stock?.quantityLiters20c && stock.quantityLiters20c > 0) {
            return stock.quantityLiters20c;
        }
        return (this.firstNumeric(payload, [
            'volumeSold',
            'quantityLiters20c',
            'quantity',
            'liters',
            'volume',
        ]) ?? 0);
    }
    resolveRevenueFromPayload(payload, volume) {
        const explicitRevenue = this.firstNumeric(payload, [
            'netRevenue',
            'revenue',
            'totalRevenue',
            'faturamento',
            'valorTotal',
            'totalValue',
            'value',
        ]);
        if (explicitRevenue !== null)
            return explicitRevenue;
        const unitPrice = this.firstNumeric(payload, [
            'unitNetPrice',
            'unitPrice',
            'salePrice',
            'pricePerLiter',
            'price',
        ]);
        if (unitPrice !== null && volume > 0) {
            return unitPrice * volume;
        }
        return 0;
    }
    resolveCostFromPayload(payload, volume, productMap) {
        const explicitCost = this.firstNumeric(payload, [
            'cost',
            'totalCost',
            'custoTotal',
            'costValue',
        ]);
        if (explicitCost !== null)
            return explicitCost;
        const unitCost = this.firstNumeric(payload, [
            'unitCost',
            'costPerLiter',
            'costPrice',
        ]);
        if (unitCost !== null && volume > 0) {
            return unitCost * volume;
        }
        const stock = (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(payload);
        if (stock?.productId && volume > 0) {
            const product = productMap.get(stock.productId);
            if (product) {
                const productCost = this.asNumber(product.costPrice);
                if (productCost !== null) {
                    return productCost * volume;
                }
            }
        }
        return 0;
    }
    formatPeriodKey(date, groupBy) {
        const year = date.getFullYear();
        if (groupBy === 'quarterly') {
            const quarter = Math.floor(date.getMonth() / 3) + 1;
            return `${year}-Q${quarter}`;
        }
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    }
    resolveRegionFromPayload(payload, fallbackByCustomerId, customerId) {
        const deliveryAddress = payload.deliveryAddress && typeof payload.deliveryAddress === 'object'
            ? payload.deliveryAddress
            : {};
        const city = deliveryAddress.city ??
            payload.deliveryCity ??
            payload.city ??
            null;
        const state = deliveryAddress.state ??
            deliveryAddress.uf ??
            payload.deliveryState ??
            payload.uf ??
            payload.state ??
            null;
        if (state || city) {
            return `${(state ?? '').trim().toUpperCase()}${city ? ` - ${String(city).trim()}` : ''}`.trim();
        }
        if (customerId) {
            return fallbackByCustomerId.get(customerId) ?? 'Não informado';
        }
        return 'Não informado';
    }
    normalizeText(value) {
        return value
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim()
            .toLowerCase();
    }
    resolveBrazilMacroRegion(region) {
        const state = region.split('-')[0]?.trim().toUpperCase();
        const byState = {
            AC: 'Norte',
            AP: 'Norte',
            AM: 'Norte',
            PA: 'Norte',
            RO: 'Norte',
            RR: 'Norte',
            TO: 'Norte',
            AL: 'Nordeste',
            BA: 'Nordeste',
            CE: 'Nordeste',
            MA: 'Nordeste',
            PB: 'Nordeste',
            PE: 'Nordeste',
            PI: 'Nordeste',
            RN: 'Nordeste',
            SE: 'Nordeste',
            DF: 'Centro-Oeste',
            GO: 'Centro-Oeste',
            MT: 'Centro-Oeste',
            MS: 'Centro-Oeste',
            ES: 'Sudeste',
            MG: 'Sudeste',
            RJ: 'Sudeste',
            SP: 'Sudeste',
            PR: 'Sul',
            RS: 'Sul',
            SC: 'Sul',
        };
        return byState[state] ?? region;
    }
    pickTopSellerRow(rows, key) {
        if (rows.length === 0)
            return null;
        return [...rows].sort((a, b) => {
            const primary = b[key] - a[key];
            if (primary !== 0)
                return primary;
            return b.netRevenue - a.netRevenue;
        })[0];
    }
    formatDateOnly(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    async getSellersDashboardMetrics(params) {
        const from = new Date(params.startDate);
        from.setHours(0, 0, 0, 0);
        const to = new Date(params.endDate);
        to.setHours(23, 59, 59, 999);
        const negotiations = await this.repo
            .createQueryBuilder('n')
            .leftJoinAndSelect('n.customer', 'customer')
            .leftJoinAndSelect('n.createdBy', 'createdBy')
            .where('n.createdAt BETWEEN :from AND :to', { from, to })
            .andWhere('n.status = :status', { status: 'concluded' })
            .orderBy('n.createdAt', 'ASC')
            .getMany();
        const allProducts = await this.productRepo.find({
            where: { isActive: true },
        });
        const productMap = new Map(allProducts.map((p) => [p.id, p]));
        const sellerIds = Array.from(new Set(negotiations
            .map((n) => n.createdById)
            .filter((id) => !!id)));
        const sellerMap = sellerIds.length > 0
            ? new Map((await this.userRepo.find({
                where: { id: (0, typeorm_2.In)(sellerIds) },
                withDeleted: true,
            })).map((u) => [u.id, u]))
            : new Map();
        const customerIds = Array.from(new Set(negotiations
            .map((n) => n.customerId)
            .filter((id) => !!id)));
        const fallbackByCustomerId = new Map();
        if (customerIds.length > 0) {
            const addressRows = await this.addressRepo
                .createQueryBuilder('a')
                .leftJoin('customer_company', 'cc', 'cc.id = a.company_id')
                .leftJoin('customer_person', 'cp', 'cp.id = a.person_id')
                .select('COALESCE(cc.customer_id, cp.customer_id)', 'customerId')
                .addSelect('a.state', 'state')
                .addSelect('a.city', 'city')
                .addSelect('a.is_primary', 'isPrimary')
                .where('COALESCE(cc.customer_id, cp.customer_id) IN (:...customerIds)', {
                customerIds,
            })
                .orderBy('a.is_primary', 'DESC')
                .addOrderBy('a.created_at', 'DESC')
                .getRawMany();
            for (const row of addressRows) {
                if (!row.customerId || fallbackByCustomerId.has(row.customerId))
                    continue;
                const region = `${(row.state ?? '').trim().toUpperCase()}${row.city ? ` - ${String(row.city).trim()}` : ''}`.trim();
                fallbackByCustomerId.set(row.customerId, region || 'NÃ£o informado');
            }
        }
        const filterRegion = params.region?.trim()
            ? this.normalizeText(params.region)
            : null;
        const filterSearch = params.search?.trim()
            ? this.normalizeText(params.search)
            : null;
        const bySellerRegion = new Map();
        for (const n of negotiations) {
            const payload = n.payload && typeof n.payload === 'object'
                ? n.payload
                : {};
            const detailedRegion = this.resolveRegionFromPayload(payload, fallbackByCustomerId, n.customerId);
            const region = this.resolveBrazilMacroRegion(detailedRegion);
            const normalizedRegion = this.normalizeText(region);
            const normalizedDetailedRegion = this.normalizeText(detailedRegion);
            const sellerId = n.createdById ?? 'nao-informado';
            const sellerName = n.createdBy?.name ??
                sellerMap.get(sellerId)?.name ??
                'Vendedor nÃ£o informado';
            if (filterRegion &&
                normalizedRegion !== filterRegion &&
                !normalizedDetailedRegion.includes(filterRegion)) {
                continue;
            }
            if (filterSearch &&
                !this.normalizeText(sellerName).includes(filterSearch)) {
                continue;
            }
            const volume = this.resolveVolumeFromPayload(payload);
            const revenue = this.resolveRevenueFromPayload(payload, volume);
            const cost = this.resolveCostFromPayload(payload, volume, productMap);
            const key = `${sellerId}__${region}`;
            const item = bySellerRegion.get(key) ?? {
                sellerId,
                sellerName,
                region,
                soldVolume: 0,
                netRevenue: 0,
                totalCost: 0,
                customers: new Set(),
                negotiationsCount: 0,
            };
            item.soldVolume += volume;
            item.netRevenue += revenue;
            item.totalCost += cost;
            item.negotiationsCount += 1;
            if (n.customerId)
                item.customers.add(n.customerId);
            bySellerRegion.set(key, item);
        }
        const data = Array.from(bySellerRegion.values())
            .map((item) => ({
            sellerId: item.sellerId,
            sellerName: item.sellerName,
            region: item.region,
            soldVolume: Number(item.soldVolume.toFixed(2)),
            netRevenue: Number(item.netRevenue.toFixed(2)),
            contributionMarginPercent: item.netRevenue > 0
                ? Number((((item.netRevenue - item.totalCost) / item.netRevenue) *
                    100).toFixed(2))
                : 0,
            activeCustomers: item.customers.size,
            negotiationsCount: item.negotiationsCount,
        }))
            .sort((a, b) => {
            const byVolume = b.soldVolume - a.soldVolume;
            if (byVolume !== 0)
                return byVolume;
            return a.sellerName.localeCompare(b.sellerName);
        });
        return {
            period: {
                startDate: this.formatDateOnly(from),
                endDate: this.formatDateOnly(to),
                period: params.period,
                region: params.region?.trim() || null,
                search: params.search?.trim() || null,
            },
            summary: {
                topByMargin: this.pickTopSellerRow(data, 'contributionMarginPercent'),
                topByVolume: this.pickTopSellerRow(data, 'soldVolume'),
                topByCustomers: this.pickTopSellerRow(data, 'activeCustomers'),
            },
            data,
        };
    }
    async getCrmDashboardMetrics(params) {
        const from = new Date(params.startDate);
        from.setHours(0, 0, 0, 0);
        const to = new Date(params.endDate);
        to.setHours(23, 59, 59, 999);
        const negotiations = await this.repo
            .createQueryBuilder('n')
            .leftJoinAndSelect('n.customer', 'customer')
            .leftJoinAndSelect('n.createdBy', 'createdBy')
            .where('n.createdAt BETWEEN :from AND :to', { from, to })
            .andWhere('n.status = :status', { status: 'concluded' })
            .orderBy('n.createdAt', 'ASC')
            .getMany();
        const allProducts = await this.productRepo.find({
            where: { isActive: true },
        });
        const productMap = new Map(allProducts.map((p) => [p.id, p]));
        const customerIds = Array.from(new Set(negotiations
            .map((n) => n.customerId)
            .filter((id) => !!id)));
        const fallbackByCustomerId = new Map();
        if (customerIds.length > 0) {
            const addressRows = await this.addressRepo
                .createQueryBuilder('a')
                .leftJoin('customer_company', 'cc', 'cc.id = a.company_id')
                .leftJoin('customer_person', 'cp', 'cp.id = a.person_id')
                .select('COALESCE(cc.customer_id, cp.customer_id)', 'customerId')
                .addSelect('a.state', 'state')
                .addSelect('a.city', 'city')
                .addSelect('a.is_primary', 'isPrimary')
                .where('COALESCE(cc.customer_id, cp.customer_id) IN (:...customerIds)', {
                customerIds,
            })
                .orderBy('a.is_primary', 'DESC')
                .addOrderBy('a.created_at', 'DESC')
                .getRawMany();
            for (const row of addressRows) {
                if (!row.customerId || fallbackByCustomerId.has(row.customerId))
                    continue;
                const region = `${(row.state ?? '').trim().toUpperCase()}${row.city ? ` - ${String(row.city).trim()}` : ''}`.trim();
                fallbackByCustomerId.set(row.customerId, region || 'Não informado');
            }
        }
        let volumeVendido = 0;
        let receitaLiquida = 0;
        let custoTotal = 0;
        const clientesComCompra = new Set();
        const receitaPorProduto = new Map();
        const seriePorPeriodo = new Map();
        const serieMensal = new Map();
        const regiaoMetricas = new Map();
        const vendasPorVendedor = new Map();
        const compradoresPorMes = new Map();
        for (const n of negotiations) {
            const payload = n.payload && typeof n.payload === 'object'
                ? n.payload
                : {};
            const volume = this.resolveVolumeFromPayload(payload);
            const revenue = this.resolveRevenueFromPayload(payload, volume);
            const cost = this.resolveCostFromPayload(payload, volume, productMap);
            volumeVendido += volume;
            receitaLiquida += revenue;
            custoTotal += cost;
            if (n.customerId) {
                clientesComCompra.add(n.customerId);
            }
            const stock = (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(payload);
            if (stock?.productId) {
                const product = productMap.get(stock.productId);
                const existing = receitaPorProduto.get(stock.productId) ?? {
                    productId: stock.productId,
                    productName: product?.name ?? 'Produto sem cadastro',
                    revenue: 0,
                    volume: 0,
                    cost: 0,
                };
                existing.revenue += revenue;
                existing.volume += volume;
                existing.cost += cost;
                receitaPorProduto.set(stock.productId, existing);
            }
            const periodKey = this.formatPeriodKey(n.createdAt, params.groupBy);
            const period = seriePorPeriodo.get(periodKey) ?? {
                volume: 0,
                revenue: 0,
            };
            period.volume += volume;
            period.revenue += revenue;
            seriePorPeriodo.set(periodKey, period);
            const monthKey = this.formatPeriodKey(n.createdAt, 'monthly');
            const monthly = serieMensal.get(monthKey) ?? { volume: 0, revenue: 0 };
            monthly.volume += volume;
            monthly.revenue += revenue;
            serieMensal.set(monthKey, monthly);
            const region = this.resolveRegionFromPayload(payload, fallbackByCustomerId, n.customerId);
            const reg = regiaoMetricas.get(region) ?? {
                region,
                volume: 0,
                revenue: 0,
                cost: 0,
                customers: new Set(),
            };
            reg.volume += volume;
            reg.revenue += revenue;
            reg.cost += cost;
            if (n.customerId)
                reg.customers.add(n.customerId);
            regiaoMetricas.set(region, reg);
            const sellerId = n.createdById ?? 'nao-informado';
            const sellerName = n.createdBy?.name ?? 'Vendedor não informado';
            const seller = vendasPorVendedor.get(sellerId) ?? {
                sellerId,
                sellerName,
                salesCount: 0,
                totalRevenue: 0,
                totalVolume: 0,
            };
            seller.salesCount += 1;
            seller.totalRevenue += revenue;
            seller.totalVolume += volume;
            vendasPorVendedor.set(sellerId, seller);
            if (n.customerId) {
                const buyers = compradoresPorMes.get(monthKey) ?? new Set();
                buyers.add(n.customerId);
                compradoresPorMes.set(monthKey, buyers);
            }
        }
        const margemMediaContribuicao = receitaLiquida > 0
            ? Number((((receitaLiquida - custoTotal) / receitaLiquida) * 100).toFixed(2))
            : 0;
        const ticketMedioPorCliente = clientesComCompra.size > 0
            ? Number((receitaLiquida / clientesComCompra.size).toFixed(2))
            : 0;
        const clientesAtivosNoPeriodo = clientesComCompra.size;
        const previousWindowMs = to.getTime() - from.getTime() + 1;
        const previousTo = new Date(from.getTime() - 1);
        const previousFrom = new Date(previousTo.getTime() - previousWindowMs + 1);
        const previousPeriod = await this.repo
            .createQueryBuilder('n')
            .where('n.createdAt BETWEEN :from AND :to', {
            from: previousFrom,
            to: previousTo,
        })
            .andWhere('n.status = :status', { status: 'concluded' })
            .getMany();
        let previousVolume = 0;
        for (const n of previousPeriod) {
            const payload = n.payload && typeof n.payload === 'object'
                ? n.payload
                : {};
            previousVolume += this.resolveVolumeFromPayload(payload);
        }
        const variacaoPct = previousVolume > 0
            ? Number((((volumeVendido - previousVolume) / previousVolume) * 100).toFixed(2))
            : null;
        const receitaLiquidaPorProduto = Array.from(receitaPorProduto.values())
            .sort((a, b) => b.revenue - a.revenue)
            .map((item) => ({
            productId: item.productId,
            productName: item.productName,
            revenue: Number(item.revenue.toFixed(2)),
            soldVolume: Number(item.volume.toFixed(2)),
            avgMarginPercent: item.revenue > 0
                ? Number((((item.revenue - item.cost) / item.revenue) * 100).toFixed(2))
                : 0,
        }));
        const produtosMaiorParticipacaoFaturamento = receitaLiquida
            ? receitaLiquidaPorProduto.map((item) => ({
                ...item,
                sharePercent: Number(((item.revenue / receitaLiquida) * 100).toFixed(2)),
            }))
            : receitaLiquidaPorProduto.map((item) => ({ ...item, sharePercent: 0 }));
        const comparativoMensalTrimestral = Array.from(seriePorPeriodo.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([period, data]) => ({
            period,
            soldVolume: Number(data.volume.toFixed(2)),
            netRevenue: Number(data.revenue.toFixed(2)),
        }));
        const evolucaoMesAMes = Array.from(serieMensal.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, data]) => ({
            month,
            soldVolume: Number(data.volume.toFixed(2)),
            netRevenue: Number(data.revenue.toFixed(2)),
        }));
        const yoyFrom = new Date(from);
        yoyFrom.setFullYear(yoyFrom.getFullYear() - 1);
        const yoyTo = new Date(to);
        yoyTo.setFullYear(yoyTo.getFullYear() - 1);
        const yoyNegotiations = await this.repo
            .createQueryBuilder('n')
            .where('n.createdAt BETWEEN :from AND :to', { from: yoyFrom, to: yoyTo })
            .andWhere('n.status = :status', { status: 'concluded' })
            .getMany();
        let yoyVolume = 0;
        let yoyRevenue = 0;
        for (const n of yoyNegotiations) {
            const payload = n.payload && typeof n.payload === 'object'
                ? n.payload
                : {};
            const volume = this.resolveVolumeFromPayload(payload);
            yoyVolume += volume;
            yoyRevenue += this.resolveRevenueFromPayload(payload, volume);
        }
        const yoyComparativo = {
            anoAnterior: {
                startDate: yoyFrom.toISOString(),
                endDate: yoyTo.toISOString(),
                soldVolume: Number(yoyVolume.toFixed(2)),
                netRevenue: Number(yoyRevenue.toFixed(2)),
            },
            anoAtual: {
                soldVolume: Number(volumeVendido.toFixed(2)),
                netRevenue: Number(receitaLiquida.toFixed(2)),
            },
            variacaoPercentualVolume: yoyVolume > 0
                ? Number((((volumeVendido - yoyVolume) / yoyVolume) * 100).toFixed(2))
                : null,
            variacaoPercentualReceita: yoyRevenue > 0
                ? Number((((receitaLiquida - yoyRevenue) / yoyRevenue) * 100).toFixed(2))
                : null,
        };
        const sazonalidade = (() => {
            const byMonthOfYear = new Map();
            for (const n of negotiations) {
                const month = n.createdAt.getMonth() + 1;
                const payload = n.payload && typeof n.payload === 'object'
                    ? n.payload
                    : {};
                const volume = this.resolveVolumeFromPayload(payload);
                const revenue = this.resolveRevenueFromPayload(payload, volume);
                const bucket = byMonthOfYear.get(month) ?? {
                    volume: 0,
                    revenue: 0,
                    count: 0,
                };
                bucket.volume += volume;
                bucket.revenue += revenue;
                bucket.count += 1;
                byMonthOfYear.set(month, bucket);
            }
            const seasonalitySeries = Array.from(byMonthOfYear.entries())
                .sort(([a], [b]) => a - b)
                .map(([month, data]) => ({
                month,
                avgVolume: Number((data.volume / Math.max(1, data.count)).toFixed(2)),
                avgRevenue: Number((data.revenue / Math.max(1, data.count)).toFixed(2)),
                totalVolume: Number(data.volume.toFixed(2)),
                totalRevenue: Number(data.revenue.toFixed(2)),
            }));
            const peak = seasonalitySeries.reduce((acc, cur) => (cur.totalVolume > acc.totalVolume ? cur : acc), {
                month: 0,
                totalVolume: 0,
                totalRevenue: 0,
                avgVolume: 0,
                avgRevenue: 0,
            });
            return {
                mesPicoVolume: peak.month || null,
                serie: seasonalitySeries,
            };
        })();
        const receitaPorRegiao = Array.from(regiaoMetricas.values())
            .map((item) => ({
            region: item.region,
            netRevenue: Number(item.revenue.toFixed(2)),
            soldVolume: Number(item.volume.toFixed(2)),
            contributionMarginPercent: item.revenue > 0
                ? Number((((item.revenue - item.cost) / item.revenue) * 100).toFixed(2))
                : 0,
        }))
            .sort((a, b) => b.netRevenue - a.netRevenue);
        const regioesMaisRelevantes = {
            porVolume: [...receitaPorRegiao]
                .sort((a, b) => b.soldVolume - a.soldVolume)
                .slice(0, 10),
            porRentabilidade: [...receitaPorRegiao]
                .sort((a, b) => b.contributionMarginPercent - a.contributionMarginPercent)
                .slice(0, 10),
        };
        const ticketMedioPorClienteDetalhado = {
            emReais: ticketMedioPorCliente,
            emLitros: clientesComCompra.size > 0
                ? Number((volumeVendido / clientesComCompra.size).toFixed(2))
                : 0,
        };
        const vendasMediasPorVendedor = Array.from(vendasPorVendedor.values())
            .map((seller) => ({
            sellerId: seller.sellerId,
            sellerName: seller.sellerName,
            salesCount: seller.salesCount,
            averageRevenue: Number((seller.totalRevenue / Math.max(1, seller.salesCount)).toFixed(2)),
            averageVolume: Number((seller.totalVolume / Math.max(1, seller.salesCount)).toFixed(2)),
        }))
            .sort((a, b) => b.averageRevenue - a.averageRevenue);
        const taxaFidelizacaoClientes = (() => {
            const months = Array.from(compradoresPorMes.keys()).sort((a, b) => a.localeCompare(b));
            const series = [];
            for (let i = 1; i < months.length; i++) {
                const prevMonth = months[i - 1];
                const currMonth = months[i];
                const prev = compradoresPorMes.get(prevMonth) ?? new Set();
                const curr = compradoresPorMes.get(currMonth) ?? new Set();
                if (prev.size === 0) {
                    series.push({ month: currMonth, retentionPercent: null });
                    continue;
                }
                let retained = 0;
                for (const customerId of prev) {
                    if (curr.has(customerId))
                        retained += 1;
                }
                series.push({
                    month: currMonth,
                    retentionPercent: Number(((retained / prev.size) * 100).toFixed(2)),
                });
            }
            const valid = series.filter((s) => s.retentionPercent !== null);
            return {
                mediaPercent: valid.length > 0
                    ? Number((valid.reduce((sum, item) => sum + (item.retentionPercent ?? 0), 0) / valid.length).toFixed(2))
                    : null,
                serie: series,
            };
        })();
        const margemMediaPorProduto = receitaLiquidaPorProduto.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            avgMarginPercent: item.avgMarginPercent,
        }));
        const receitaPorCliente = new Map();
        for (const n of negotiations) {
            if (!n.customerId)
                continue;
            const payload = n.payload && typeof n.payload === 'object'
                ? n.payload
                : {};
            const volume = this.resolveVolumeFromPayload(payload);
            const revenue = this.resolveRevenueFromPayload(payload, volume);
            const existing = receitaPorCliente.get(n.customerId) ?? {
                customerId: n.customerId,
                customerName: n.customer?.displayName ?? 'Cliente não identificado',
                revenue: 0,
                volume: 0,
                orders: 0,
            };
            existing.revenue += revenue;
            existing.volume += volume;
            existing.orders += 1;
            receitaPorCliente.set(n.customerId, existing);
        }
        const rankingClientes = Array.from(receitaPorCliente.values()).sort((a, b) => b.revenue - a.revenue);
        const top10Clientes = rankingClientes.slice(0, 10).map((c) => ({
            customerId: c.customerId,
            customerName: c.customerName,
            netRevenue: Number(c.revenue.toFixed(2)),
            soldVolume: Number(c.volume.toFixed(2)),
            participationPercent: receitaLiquida > 0
                ? Number(((c.revenue / receitaLiquida) * 100).toFixed(2))
                : 0,
        }));
        const totalRevenueTop10 = top10Clientes.reduce((sum, c) => sum + c.netRevenue, 0);
        const participacaoTop10Clientes = {
            top10: top10Clientes,
            top10Revenue: Number(totalRevenueTop10.toFixed(2)),
            top10SharePercent: receitaLiquida > 0
                ? Number(((totalRevenueTop10 / receitaLiquida) * 100).toFixed(2))
                : 0,
        };
        const concentracaoClientes = (() => {
            if (rankingClientes.length === 0 || receitaLiquida <= 0) {
                return {
                    hhi: 0,
                    top1Percent: 0,
                    top5Percent: 0,
                    top10Percent: 0,
                };
            }
            let hhi = 0;
            for (const c of rankingClientes) {
                const share = c.revenue / receitaLiquida;
                hhi += share * share;
            }
            const topNShare = (n) => Number(((rankingClientes
                .slice(0, n)
                .reduce((sum, c) => sum + c.revenue, 0) /
                receitaLiquida) *
                100).toFixed(2));
            return {
                hhi: Number((hhi * 10000).toFixed(2)),
                top1Percent: topNShare(1),
                top5Percent: topNShare(5),
                top10Percent: topNShare(10),
            };
        })();
        const historicoClientes = await this.repo
            .createQueryBuilder('n')
            .leftJoinAndSelect('n.customer', 'customer')
            .where('n.status = :status', { status: 'concluded' })
            .andWhere('n.customerId IS NOT NULL')
            .orderBy('n.createdAt', 'ASC')
            .getMany();
        const primeiroPedidoPorCliente = new Map();
        const comprasPorCliente = new Map();
        let negociacoesGanhasPeriodo = 0;
        for (const n of negotiations) {
            const payload = n.payload && typeof n.payload === 'object'
                ? n.payload
                : {};
            if (payload.isWon === true || n.status === 'concluded')
                negociacoesGanhasPeriodo += 1;
        }
        for (const n of historicoClientes) {
            if (!n.customerId)
                continue;
            const first = primeiroPedidoPorCliente.get(n.customerId);
            if (!first || n.createdAt < first) {
                primeiroPedidoPorCliente.set(n.customerId, n.createdAt);
            }
            const payload = n.payload && typeof n.payload === 'object'
                ? n.payload
                : {};
            const stock = (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(payload);
            const list = comprasPorCliente.get(n.customerId) ?? [];
            list.push({ at: n.createdAt, productId: stock?.productId ?? null });
            comprasPorCliente.set(n.customerId, list);
        }
        const novosClientesPeriodo = Array.from(primeiroPedidoPorCliente.entries())
            .filter(([, firstDate]) => firstDate >= from && firstDate <= to)
            .map(([customerId, firstDate]) => {
            const c = receitaPorCliente.get(customerId);
            return {
                customerId,
                customerName: c?.customerName ?? 'Cliente não identificado',
                firstPurchaseAt: firstDate.toISOString(),
            };
        });
        const churnClientes = (() => {
            const thresholdDays = 90;
            const beforeThreshold = new Date(to);
            beforeThreshold.setDate(beforeThreshold.getDate() - thresholdDays);
            const activeRecent = new Set();
            const activeBefore = new Set();
            for (const [customerId, events] of comprasPorCliente.entries()) {
                let hasRecent = false;
                let hasOld = false;
                for (const e of events) {
                    if (e.at > beforeThreshold && e.at <= to)
                        hasRecent = true;
                    if (e.at <= beforeThreshold)
                        hasOld = true;
                }
                if (hasRecent)
                    activeRecent.add(customerId);
                if (hasOld)
                    activeBefore.add(customerId);
            }
            let churned = 0;
            for (const customerId of activeBefore) {
                if (!activeRecent.has(customerId))
                    churned += 1;
            }
            return {
                regraDiasSemCompra: thresholdDays,
                churnedCustomers: churned,
                baseClientesAnteriores: activeBefore.size,
                churnRatePercent: activeBefore.size > 0
                    ? Number(((churned / activeBefore.size) * 100).toFixed(2))
                    : null,
            };
        })();
        const crossSelling = (() => {
            const pairCount = new Map();
            for (const events of comprasPorCliente.values()) {
                const products = Array.from(new Set(events.map((e) => e.productId).filter((id) => !!id))).sort((a, b) => a.localeCompare(b));
                for (let i = 0; i < products.length; i++) {
                    for (let j = i + 1; j < products.length; j++) {
                        const key = `${products[i]}__${products[j]}`;
                        pairCount.set(key, (pairCount.get(key) ?? 0) + 1);
                    }
                }
            }
            const topPairs = Array.from(pairCount.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 15)
                .map(([key, customers]) => {
                const [p1, p2] = key.split('__');
                return {
                    productAId: p1,
                    productAName: productMap.get(p1)?.name ?? 'Produto A',
                    productBId: p2,
                    productBName: productMap.get(p2)?.name ?? 'Produto B',
                    sharedCustomers: customers,
                };
            });
            return { topPairs };
        })();
        const perfilCarteiraClientes = (() => {
            const total = clientesComCompra.size;
            if (total === 0) {
                return {
                    byType: [],
                    observacao: 'Sem clientes com compra no período para classificação por perfil.',
                };
            }
            const company = negotiations.filter((n) => n.customer?.kind === 'COMPANY').length;
            const person = negotiations.filter((n) => n.customer?.kind === 'PERSON').length;
            return {
                byType: [
                    {
                        profile: 'COMPANY',
                        negotiations: company,
                        percent: Number(((company / negotiations.length) * 100).toFixed(2)),
                    },
                    {
                        profile: 'PERSON',
                        negotiations: person,
                        percent: Number(((person / negotiations.length) * 100).toFixed(2)),
                    },
                ],
                observacao: 'Perfil baseado no tipo cadastral do cliente (PJ/PF).',
            };
        })();
        const totalNegociacoesPeriodo = await this.repo
            .createQueryBuilder('n')
            .where('n.createdAt BETWEEN :from AND :to', { from, to })
            .getCount();
        const taxaConversao = {
            regra: "status = 'concluded' considerado como convertido",
            converted: negotiations.length,
            total: totalNegociacoesPeriodo,
            conversionPercent: totalNegociacoesPeriodo > 0
                ? Number(((negotiations.length / totalNegociacoesPeriodo) * 100).toFixed(2))
                : null,
            wonFlagInPayload: negociacoesGanhasPeriodo,
        };
        const goals = await this.crmGoalRepo.find({
            where: { isActive: true },
            order: { createdAt: 'DESC' },
        });
        const metasAvaliadas = goals
            .filter((g) => g.periodStart <= to && g.periodEnd >= from)
            .map((goal) => {
            const target = Number(goal.targetValue);
            let achieved = 0;
            if (goal.metricKey === crm_goal_entity_1.CrmGoalMetricKey.VOLUME)
                achieved = volumeVendido;
            if (goal.metricKey === crm_goal_entity_1.CrmGoalMetricKey.NET_REVENUE)
                achieved = receitaLiquida;
            if (goal.metricKey === crm_goal_entity_1.CrmGoalMetricKey.CONTRIBUTION_MARGIN)
                achieved = margemMediaContribuicao;
            if (goal.metricKey === crm_goal_entity_1.CrmGoalMetricKey.NEW_CUSTOMERS)
                achieved = novosClientesPeriodo.length;
            if (goal.metricKey === crm_goal_entity_1.CrmGoalMetricKey.PRODUCT_MARGIN) {
                const found = margemMediaPorProduto.find((p) => p.productId === goal.scopeRef);
                achieved = found?.avgMarginPercent ?? 0;
            }
            if (goal.metricKey === crm_goal_entity_1.CrmGoalMetricKey.INADIMPLENCIA_MAXIMA)
                achieved = 0;
            if (goal.metricKey === crm_goal_entity_1.CrmGoalMetricKey.NPS)
                achieved = 0;
            const attainmentPercent = target > 0
                ? goal.direction === crm_goal_entity_1.CrmGoalDirection.LOWER_IS_BETTER
                    ? achieved <= 0
                        ? 100
                        : Number(((target / achieved) * 100).toFixed(2))
                    : Number(((achieved / target) * 100).toFixed(2))
                : null;
            const isAboveGoal = goal.direction === crm_goal_entity_1.CrmGoalDirection.LOWER_IS_BETTER
                ? achieved <= target
                : achieved >= target;
            return {
                id: goal.id,
                name: goal.name,
                metricKey: goal.metricKey,
                direction: goal.direction,
                scopeType: goal.scopeType,
                scopeRef: goal.scopeRef,
                targetValue: target,
                achievedValue: Number(achieved.toFixed(2)),
                attainmentPercent,
                isAboveGoal,
            };
        });
        const metas = {
            status: goals.length > 0 ? 'implementado' : 'dependente_de_modulo',
            message: goals.length > 0
                ? 'Metas ativas avaliadas contra realizado no período.'
                : 'Cadastre metas no módulo /crm-goals para habilitar planejado x realizado.',
            comparacaoPlanejadoVsRealizado: metasAvaliadas,
            metaVolumeVendido: metasAvaliadas.filter((m) => m.metricKey === crm_goal_entity_1.CrmGoalMetricKey.VOLUME),
            metaFaturamentoBrutoLiquido: metasAvaliadas.filter((m) => m.metricKey === crm_goal_entity_1.CrmGoalMetricKey.NET_REVENUE),
            metaMargemContribuicaoPorProduto: metasAvaliadas.filter((m) => m.metricKey === crm_goal_entity_1.CrmGoalMetricKey.PRODUCT_MARGIN),
            metaNovosClientes: metasAvaliadas.filter((m) => m.metricKey === crm_goal_entity_1.CrmGoalMetricKey.NEW_CUSTOMERS),
            metasCrescimentoRegional: metasAvaliadas.filter((m) => m.metricKey === crm_goal_entity_1.CrmGoalMetricKey.REGIONAL_GROWTH),
            metaInadimplenciaMaxima: metasAvaliadas.filter((m) => m.metricKey === crm_goal_entity_1.CrmGoalMetricKey.INADIMPLENCIA_MAXIMA),
            metaSatisfacaoNps: metasAvaliadas.filter((m) => m.metricKey === crm_goal_entity_1.CrmGoalMetricKey.NPS),
            produtosSegmentosAcimaMeta: metasAvaliadas.filter((m) => m.isAboveGoal),
            identificacaoGaps: metasAvaliadas.filter((m) => !m.isAboveGoal),
            pontosCriticosBaixoDesempenho: metasAvaliadas
                .filter((m) => (m.attainmentPercent ?? 0) < 80)
                .sort((a, b) => (a.attainmentPercent ?? 0) - (b.attainmentPercent ?? 0)),
            evolucaoHistoricaAtingimento: evolucaoMesAMes.map((row) => {
                const goalVolume = metasAvaliadas.find((g) => g.metricKey === crm_goal_entity_1.CrmGoalMetricKey.VOLUME)?.targetValue;
                return {
                    month: row.month,
                    volumeAtingimentoPercent: goalVolume && goalVolume > 0
                        ? Number(((row.soldVolume / goalVolume) * 100).toFixed(2))
                        : null,
                };
            }),
        };
        const serieClientesAtivos = await this.repo
            .createQueryBuilder('n')
            .select(`date_trunc('month', n.createdAt)`, 'bucket')
            .addSelect('COUNT(DISTINCT n.customerId)', 'activeCustomers')
            .where('n.createdAt BETWEEN :from AND :to', { from, to })
            .andWhere('n.status = :status', { status: 'concluded' })
            .andWhere('n.customerId IS NOT NULL')
            .groupBy('bucket')
            .orderBy('bucket', 'ASC')
            .getRawMany();
        return {
            period: {
                startDate: from.toISOString(),
                endDate: to.toISOString(),
                groupBy: params.groupBy,
            },
            indicadores: {
                volumeVendas: Number(volumeVendido.toFixed(2)),
                volumeTotalVendas: {
                    litros: Number(volumeVendido.toFixed(2)),
                    reais: Number(receitaLiquida.toFixed(2)),
                },
                receitaLiquidaTotal: Number(receitaLiquida.toFixed(2)),
                margemContribuicaoMediaPercent: margemMediaContribuicao,
                ticketMedioPorCliente,
                ticketMedioPorClienteDetalhado,
                clientesAtivosNoPeriodo,
            },
            receitaLiquidaPorProduto,
            participacaoPorProduto: produtosMaiorParticipacaoFaturamento,
            produtosMaiorParticipacaoFaturamento,
            receitaPorRegiao,
            regioesMaisRelevantes,
            sazonalidade,
            evolucaoMesAMes,
            comparativoYoY: yoyComparativo,
            vendasMediasPorVendedor,
            taxaFidelizacaoClientes,
            margemMediaPorProduto,
            perfilCarteiraClientes,
            concentracaoClientes,
            participacaoTop10Clientes,
            novosClientesAdquiridosPeriodo: {
                count: novosClientesPeriodo.length,
                customers: novosClientesPeriodo,
                regra: 'cliente com primeira compra concluída dentro do período consultado',
            },
            churnClientes,
            taxaConversao,
            crossSelling,
            metas,
            oportunidadesExpansao: {
                status: 'nao_so_dashboard',
                message: 'Painel pode apoiar, mas execução depende de gestão comercial e planejamento.',
            },
            expansaoCarteiraClientes: {
                status: 'nao_so_dashboard',
                message: 'Indicador apoia, mas crescimento de carteira é ação estratégica/comercial.',
            },
            revisaoPlanoMetas: {
                status: 'nao_so_dashboard',
                message: 'Processo gerencial, não apenas visualização em dashboard.',
            },
            reforcoEquipeComercial: {
                status: 'nao_so_dashboard',
                message: 'Ação de gestão de pessoas/comercial.',
            },
            incentivoBonificacao: {
                status: 'nao_so_dashboard',
                message: 'Processo de RH/comercial apoiado por indicadores.',
            },
            expansaoTerritorialPlanejada: {
                status: 'nao_so_dashboard',
                message: 'Estratégia comercial e operacional.',
            },
            contratosLongoPrazo: {
                status: 'nao_so_dashboard',
                message: 'Processo comercial/contratual.',
            },
            focoClientesAltoPotencial: {
                status: 'nao_so_dashboard',
                message: 'Depende de atuação comercial além do indicador.',
            },
            campanhasFidelizacao: {
                status: 'nao_so_dashboard',
                message: 'Exige execução de CRM/comercial.',
            },
            apoioInteligenciaMercado: {
                status: 'dependente_de_integracao',
                message: 'Requer fontes externas e/ou stack de BI para análises avançadas.',
            },
            comparativoMensalTrimestral: {
                periodoAnterior: {
                    startDate: previousFrom.toISOString(),
                    endDate: previousTo.toISOString(),
                    soldVolume: Number(previousVolume.toFixed(2)),
                },
                periodoAtual: {
                    soldVolume: Number(volumeVendido.toFixed(2)),
                },
                variacaoPercentualVolume: variacaoPct,
                series: comparativoMensalTrimestral,
            },
            evolucaoBaseClientesAtivos: serieClientesAtivos.map((row) => ({
                month: new Date(row.bucket).toISOString().slice(0, 7),
                activeCustomers: Number(row.activeCustomers),
            })),
            observacoesFonteDados: [
                'Volume considera payload.stock.quantityLiters20c e campos alternativos no payload.',
                'Receita usa netRevenue/revenue/totalValue no payload; em fallback usa unitPrice * volume.',
                'Margem de contribuição usa custo do payload; em fallback usa custo cadastrado do produto.',
                'Região prioriza endereço de entrega no payload e usa endereço principal do cliente como fallback.',
                'YoY compara com o mesmo intervalo de datas no ano anterior.',
            ],
        };
    }
    async syncReservationLifecycle(before, after, requesterId) {
        const beforeConcluded = before?.status === 'concluded';
        const afterConcluded = after.status === 'concluded';
        const beforeStock = before
            ? (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(before.payload)
            : null;
        const afterStock = (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(after.payload);
        if (!beforeConcluded && afterConcluded && afterStock) {
            await this.storageMovementsService.reserveForConcludedNegotiation({ negotiationId: after.id, stock: afterStock }, requesterId);
            return;
        }
        if (beforeConcluded && !afterConcluded && beforeStock) {
            await this.storageMovementsService.releaseReservationForNegotiation({ negotiationId: after.id, stock: beforeStock }, requesterId);
            return;
        }
        if (beforeConcluded && afterConcluded && beforeStock && afterStock) {
            const changed = beforeStock.productId !== afterStock.productId ||
                beforeStock.facilityId !== afterStock.facilityId ||
                (beforeStock.tankId ?? null) !== (afterStock.tankId ?? null) ||
                (beforeStock.lotCode ?? null) !== (afterStock.lotCode ?? null) ||
                beforeStock.quantityLiters20c !== afterStock.quantityLiters20c;
            if (changed) {
                await this.storageMovementsService.releaseReservationForNegotiation({ negotiationId: after.id, stock: beforeStock }, requesterId);
                await this.storageMovementsService.reserveForConcludedNegotiation({ negotiationId: after.id, stock: afterStock }, requesterId);
            }
        }
    }
    async saveMarketIndicatorsSnapshot(params) {
        let raw = null;
        try {
            raw = await this.redis.get(this.redisCurrentKey);
        }
        catch {
            return;
        }
        if (!raw)
            return;
        let parsed;
        try {
            parsed = JSON.parse(raw);
        }
        catch {
            return;
        }
        let marketScrapedAt = parsed?.scrapedAt ? new Date(parsed.scrapedAt) : null;
        if (marketScrapedAt && Number.isNaN(marketScrapedAt.getTime())) {
            marketScrapedAt = null;
        }
        const assets = Array.isArray(parsed?.assets) ? parsed.assets : [];
        const rows = SCREEN_ASSET_KEYS.map((assetKey) => {
            const investingId = INVESTING_ID_BY_SCREEN_ASSET[assetKey];
            const found = assets.find((a) => a?.id === investingId);
            return {
                negotiationId: params.negotiationId,
                snapshotKind: params.snapshotKind,
                assetKey,
                value: found?.price ?? null,
                valueText: found?.lastText ?? null,
                marketScrapedAt: marketScrapedAt && !Number.isNaN(marketScrapedAt.getTime())
                    ? marketScrapedAt
                    : null,
            };
        });
        await this.marketSnapshotRepo
            .createQueryBuilder()
            .insert()
            .values(rows)
            .orIgnore()
            .execute();
    }
    async list(params) {
        const page = Math.max(1, Number(params.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(params.limit) || 10));
        const skip = (page - 1) * limit;
        const qb = this.repo
            .createQueryBuilder('n')
            .leftJoinAndSelect('n.customer', 'customer')
            .leftJoinAndSelect('n.createdBy', 'createdBy')
            .leftJoinAndSelect('n.stage', 'stage')
            .orderBy('n.createdAt', 'DESC')
            .skip(skip)
            .take(limit);
        const [rows, total] = await qb.getManyAndCount();
        const totalPages = Math.ceil(total / limit);
        const data = rows.map((n) => ({
            ...n,
            stage: n.stage
                ? {
                    ...n.stage,
                    displayLabel: `Etapa ${n.stage.order} - ${n.stage.name}`,
                }
                : null,
        }));
        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page * limit < total,
                hasPrev: page > 1,
            },
        };
    }
    async conclude(body, createdById) {
        const negotiation = this.repo.create({
            status: body?.status ?? 'concluded',
            customerId: typeof body?.customerId === 'undefined' ? null : body.customerId,
            stageId: typeof body?.stageId === 'undefined' ? null : (body.stageId ?? null),
            createdById,
            payload: body ?? {},
        });
        const saved = await this.repo.save(negotiation);
        await this.saveMarketIndicatorsSnapshot({
            negotiationId: saved.id,
            snapshotKind: 'started',
        });
        if (saved.status === 'concluded') {
            await this.saveMarketIndicatorsSnapshot({
                negotiationId: saved.id,
                snapshotKind: 'concluded',
            });
            const stock = (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(saved.payload);
            if (stock) {
                await this.storageMovementsService.reserveForConcludedNegotiation({ negotiationId: saved.id, stock }, createdById);
            }
        }
        if (this.shouldGenerateOrder(saved)) {
            await this.ordersService.createLogisticOrderFromNegotiation(saved.id, createdById);
        }
        await this.audit.record({
            userId: createdById,
            action: 'CREATE',
            entity: 'negotiation',
            entityId: saved.id,
            before: null,
            after: saved,
        });
        const withRelations = await this.repo.findOne({
            where: { id: saved.id },
            relations: ['stage', 'customer', 'createdBy'],
        });
        const data = withRelations
            ? {
                ...withRelations,
                stage: withRelations.stage
                    ? {
                        ...withRelations.stage,
                        displayLabel: `Etapa ${withRelations.stage.order} - ${withRelations.stage.name}`,
                    }
                    : null,
            }
            : saved;
        return {
            message: 'Negociação concluída com sucesso.',
            data,
        };
    }
    async update(id, body, requesterId) {
        const existing = await this.repo.findOne({ where: { id } });
        if (!existing) {
            throw new common_1.NotFoundException('Negociação não encontrada.');
        }
        const before = { ...existing };
        existing.status = body?.status ?? existing.status;
        existing.customerId =
            typeof body?.customerId === 'undefined'
                ? existing.customerId
                : (body.customerId ?? null);
        existing.stageId =
            typeof body?.stageId === 'undefined'
                ? existing.stageId
                : (body.stageId ?? null);
        const reservedKeys = [
            'status',
            'customerId',
            'stageId',
            'createdById',
            'id',
            'createdAt',
        ];
        const currentPayload = existing.payload && typeof existing.payload === 'object'
            ? { ...existing.payload }
            : {};
        if (body && typeof body === 'object') {
            for (const key of Object.keys(body)) {
                if (!reservedKeys.includes(key)) {
                    currentPayload[key] = body[key];
                }
            }
        }
        existing.payload = currentPayload;
        const saved = await this.repo.save(existing);
        await this.syncReservationLifecycle(before, saved, requesterId);
        if (before.status !== 'concluded' && saved.status === 'concluded') {
            await this.saveMarketIndicatorsSnapshot({
                negotiationId: saved.id,
                snapshotKind: 'concluded',
            });
        }
        if (!this.shouldGenerateOrder(before) && this.shouldGenerateOrder(saved)) {
            await this.ordersService.createLogisticOrderFromNegotiation(saved.id, requesterId);
        }
        await this.audit.record({
            userId: requesterId,
            action: 'UPDATE',
            entity: 'negotiation',
            entityId: saved.id,
            before,
            after: saved,
        });
        const withRelations = await this.repo.findOne({
            where: { id: saved.id },
            relations: ['stage', 'customer', 'createdBy'],
        });
        const dataToReturn = withRelations
            ? {
                ...withRelations,
                stage: withRelations.stage
                    ? {
                        ...withRelations.stage,
                        displayLabel: `Etapa ${withRelations.stage.order} - ${withRelations.stage.name}`,
                    }
                    : null,
            }
            : saved;
        const history = await this.audit.listByEntity({
            entity: 'negotiation',
            entityId: saved.id,
            page: 1,
            limit: 1,
        });
        const last = history.data[0] ?? null;
        let lastUserName = null;
        if (last?.userId) {
            const u = await this.userRepo.findOne({
                where: { id: last.userId },
                select: { id: true, name: true },
            });
            lastUserName = u?.name ?? null;
        }
        return {
            message: 'Negociação atualizada com sucesso.',
            data: dataToReturn,
            lastChange: last
                ? {
                    userId: last.userId ?? null,
                    userName: lastUserName,
                    at: last.createdAt,
                }
                : null,
        };
    }
    async remove(id, requesterId) {
        const existing = await this.repo.findOne({ where: { id } });
        if (!existing) {
            throw new common_1.NotFoundException('Negociação não encontrada.');
        }
        if (existing.status === 'concluded') {
            const stock = (0, negotiation_stock_contract_1.parseNegotiationStockPayload)(existing.payload);
            if (stock) {
                await this.storageMovementsService.releaseReservationForNegotiation({ negotiationId: existing.id, stock }, requesterId);
            }
        }
        await this.repo.delete(id);
        await this.audit.record({
            userId: requesterId,
            action: 'DELETE',
            entity: 'negotiation',
            entityId: existing.id,
            before: existing,
            after: null,
        });
        return { message: 'Negociação excluída com sucesso.' };
    }
    async history(params) {
        const existing = await this.repo.findOne({ where: { id: params.id } });
        if (!existing) {
            throw new common_1.NotFoundException('Negociação não encontrada.');
        }
        const result = await this.audit.listByEntity({
            entity: 'negotiation',
            entityId: params.id,
            page: params.page,
            limit: params.limit,
        });
        const userIds = Array.from(new Set(result.data.map((l) => l.userId).filter((id) => !!id)));
        let users = [];
        if (userIds.length > 0) {
            users = await this.userRepo.find({
                where: { id: (0, typeorm_2.In)(userIds) },
                select: { id: true, name: true },
            });
        }
        const userMap = new Map(users.map((u) => [u.id, u.name]));
        return {
            data: result.data.map((l) => ({
                action: l.action,
                userId: l.userId ?? null,
                userName: l.userId ? (userMap.get(l.userId) ?? null) : null,
                at: l.createdAt,
            })),
            pagination: result.pagination,
        };
    }
    async getMarketIndicatorsSnapshots(negotiationId) {
        return this.marketSnapshotRepo
            .createQueryBuilder('s')
            .where('s.negotiationId = :negotiationId', { negotiationId })
            .orderBy('s.snapshotKind', 'ASC')
            .addOrderBy('s.assetKey', 'ASC')
            .getMany();
    }
};
exports.NegotiationsService = NegotiationsService;
exports.NegotiationsService = NegotiationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(negotiation_entity_1.Negotiation)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __param(3, (0, typeorm_1.InjectRepository)(address_entity_1.Address)),
    __param(4, (0, typeorm_1.InjectRepository)(crm_goal_entity_1.CrmGoal)),
    __param(9, (0, typeorm_1.InjectRepository)(negotiation_market_indicators_snapshot_entity_1.NegotiationMarketIndicatorsSnapshot)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        audit_service_1.AuditService,
        redis_service_1.RedisService,
        movements_service_1.StorageMovementsService,
        orders_service_1.OrdersService,
        typeorm_2.Repository])
], NegotiationsService);
//# sourceMappingURL=negotiations.service.js.map