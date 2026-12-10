"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VolumeIndicatorService = void 0;
const common_1 = require("@nestjs/common");
const indicator_state_enum_1 = require("../../domain/enums/indicator-state.enum");
let VolumeIndicatorService = class VolumeIndicatorService {
    calculate(history, windowDays, thresholds) {
        const now = new Date();
        const recentStart = new Date(now.getTime() - windowDays * 24 * 60 * 60 * 1000);
        const previousStart = new Date(recentStart.getTime() - windowDays * 24 * 60 * 60 * 1000);
        const recentOrders = history.orders.filter((o) => o.date >= recentStart && o.date < now);
        const previousOrders = history.orders.filter((o) => o.date >= previousStart && o.date < recentStart);
        const recentVolume = recentOrders.reduce((sum, o) => sum + o.total, 0);
        const previousVolume = previousOrders.reduce((sum, o) => sum + o.total, 0);
        if (previousVolume === 0) {
            return {
                metric: null,
                state: indicator_state_enum_1.IndicatorState.NEUTRO,
                rawData: { recent: recentVolume, previous: previousVolume },
            };
        }
        const variation = (recentVolume - previousVolume) / previousVolume;
        let state;
        if (variation >= thresholds.ok) {
            state = indicator_state_enum_1.IndicatorState.OK;
        }
        else if (variation >= thresholds.attention) {
            state = indicator_state_enum_1.IndicatorState.ATENCAO;
        }
        else {
            state = indicator_state_enum_1.IndicatorState.CRITICO;
        }
        return {
            metric: variation,
            state,
            rawData: { recent: recentVolume, previous: previousVolume },
        };
    }
};
exports.VolumeIndicatorService = VolumeIndicatorService;
exports.VolumeIndicatorService = VolumeIndicatorService = __decorate([
    (0, common_1.Injectable)()
], VolumeIndicatorService);
//# sourceMappingURL=volume-indicator.service.js.map