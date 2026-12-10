"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntervalIndicatorService = void 0;
const common_1 = require("@nestjs/common");
const indicator_state_enum_1 = require("../../domain/enums/indicator-state.enum");
let IntervalIndicatorService = class IntervalIndicatorService {
    calculate(history, windowDays, thresholds) {
        const now = new Date();
        const recentStart = new Date(now.getTime() - windowDays * 24 * 60 * 60 * 1000);
        const previousStart = new Date(recentStart.getTime() - windowDays * 24 * 60 * 60 * 1000);
        const recentOrders = history.orders
            .filter((o) => o.date >= recentStart && o.date < now)
            .sort((a, b) => a.date.getTime() - b.date.getTime());
        const previousOrders = history.orders
            .filter((o) => o.date >= previousStart && o.date < recentStart)
            .sort((a, b) => a.date.getTime() - b.date.getTime());
        const recentInterval = this.calculateAverageInterval(recentOrders);
        const previousInterval = this.calculateAverageInterval(previousOrders);
        if (recentInterval === null ||
            previousInterval === null ||
            previousInterval === 0) {
            return {
                metric: null,
                state: indicator_state_enum_1.IndicatorState.NEUTRO,
                rawData: { recent: recentInterval, previous: previousInterval },
            };
        }
        const ratio = recentInterval / previousInterval;
        let state;
        if (ratio <= thresholds.ok) {
            state = indicator_state_enum_1.IndicatorState.OK;
        }
        else if (ratio <= thresholds.attention) {
            state = indicator_state_enum_1.IndicatorState.ATENCAO;
        }
        else {
            state = indicator_state_enum_1.IndicatorState.CRITICO;
        }
        return {
            metric: ratio,
            state,
            rawData: { recent: recentInterval, previous: previousInterval },
        };
    }
    calculateAverageInterval(orders) {
        if (orders.length < 2)
            return null;
        const intervals = [];
        for (let i = 1; i < orders.length; i++) {
            intervals.push(orders[i].date.getTime() - orders[i - 1].date.getTime());
        }
        return (intervals.reduce((sum, i) => sum + i, 0) /
            intervals.length /
            (24 * 60 * 60 * 1000));
    }
};
exports.IntervalIndicatorService = IntervalIndicatorService;
exports.IntervalIndicatorService = IntervalIndicatorService = __decorate([
    (0, common_1.Injectable)()
], IntervalIndicatorService);
//# sourceMappingURL=interval-indicator.service.js.map