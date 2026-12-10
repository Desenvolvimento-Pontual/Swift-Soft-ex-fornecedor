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
exports.NegotiationsController = void 0;
const common_1 = require("@nestjs/common");
const negotiations_service_1 = require("./negotiations.service");
const user_decorator_1 = require("../../_common/decorators/user.decorator");
const rule_decorator_1 = require("../../auth/decorators/rule.decorator");
let NegotiationsController = class NegotiationsController {
    constructor(svc) {
        this.svc = svc;
    }
    async crmDashboard(startDate, endDate, groupBy) {
        const normalizeDate = (raw, fallback) => {
            if (!raw?.trim())
                return fallback ?? new Date();
            if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
                const [year, month, day] = raw.trim().split('-').map(Number);
                return new Date(year, month - 1, day);
            }
            const parsed = new Date(raw);
            if (Number.isNaN(parsed.getTime())) {
                throw new common_1.BadRequestException(`Data inválida: ${raw}`);
            }
            return parsed;
        };
        const end = normalizeDate(endDate, new Date());
        const start = normalizeDate(startDate, new Date(end.getFullYear(), end.getMonth() - 11, 1));
        if (start > end) {
            throw new common_1.BadRequestException('startDate deve ser menor ou igual a endDate.');
        }
        return this.svc.getCrmDashboardMetrics({
            startDate: start,
            endDate: end,
            groupBy: groupBy === 'quarterly' ? 'quarterly' : 'monthly',
        });
    }
    async sellersDashboard(startDate, endDate, period, region, search) {
        const normalizeDate = (raw, fallback) => {
            if (!raw?.trim())
                return fallback ?? new Date();
            if (/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
                const [year, month, day] = raw.trim().split('-').map(Number);
                return new Date(year, month - 1, day);
            }
            const parsed = new Date(raw);
            if (Number.isNaN(parsed.getTime())) {
                throw new common_1.BadRequestException(`Data invÃ¡lida: ${raw}`);
            }
            return parsed;
        };
        const normalizedPeriod = period === 'day' || period === 'week' || period === 'month'
            ? period
            : 'month';
        const end = normalizeDate(endDate, new Date());
        const defaultStart = new Date(end);
        if (normalizedPeriod === 'day') {
            defaultStart.setHours(0, 0, 0, 0);
        }
        else if (normalizedPeriod === 'week') {
            defaultStart.setDate(defaultStart.getDate() - 6);
        }
        else {
            defaultStart.setDate(1);
        }
        const start = normalizeDate(startDate, defaultStart);
        if (start > end) {
            throw new common_1.BadRequestException('startDate deve ser menor ou igual a endDate.');
        }
        return this.svc.getSellersDashboardMetrics({
            startDate: start,
            endDate: end,
            period: normalizedPeriod,
            region,
            search,
        });
    }
    async list(page, limit, requesterId) {
        return this.svc.list({
            page: page,
            limit: limit,
            requesterId: requesterId ?? '',
        });
    }
    async history(id, page, limit, requesterId) {
        return this.svc.history({
            id,
            page: page,
            limit: limit,
            requesterId: requesterId ?? '',
        });
    }
    async update(id, body, requesterId) {
        return this.svc.update(id, body, requesterId);
    }
    async conclude(body, userId) {
        return this.svc.conclude(body, userId);
    }
    async remove(id, requesterId) {
        return this.svc.remove(id, requesterId);
    }
    async marketIndicatorsSnapshots(id) {
        return this.svc.getMarketIndicatorsSnapshots(id);
    }
};
exports.NegotiationsController = NegotiationsController;
__decorate([
    (0, common_1.Get)('crm-dashboard'),
    (0, rule_decorator_1.Authz)('orders.read'),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __param(2, (0, common_1.Query)('groupBy')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], NegotiationsController.prototype, "crmDashboard", null);
__decorate([
    (0, common_1.Get)('sellers-dashboard'),
    (0, rule_decorator_1.Authz)('orders.read'),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __param(2, (0, common_1.Query)('period')),
    __param(3, (0, common_1.Query)('region')),
    __param(4, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], NegotiationsController.prototype, "sellersDashboard", null);
__decorate([
    (0, common_1.Get)(),
    (0, rule_decorator_1.Authz)('orders.read'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Promise)
], NegotiationsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id/history'),
    (0, rule_decorator_1.Authz)('orders.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __param(3, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, String]),
    __metadata("design:returntype", Promise)
], NegotiationsController.prototype, "history", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, rule_decorator_1.Authz)('orders.create'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], NegotiationsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, rule_decorator_1.Authz)('orders.create'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], NegotiationsController.prototype, "conclude", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, rule_decorator_1.Authz)('orders.create'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __param(1, (0, user_decorator_1.User)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], NegotiationsController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(':id/market-indicators-snapshots'),
    (0, rule_decorator_1.Authz)('orders.read'),
    __param(0, (0, common_1.Param)('id', new common_1.ParseUUIDPipe())),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NegotiationsController.prototype, "marketIndicatorsSnapshots", null);
exports.NegotiationsController = NegotiationsController = __decorate([
    (0, common_1.Controller)('negotiations'),
    __metadata("design:paramtypes", [negotiations_service_1.NegotiationsService])
], NegotiationsController);
//# sourceMappingURL=negotiations.controller.js.map