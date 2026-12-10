import { CustomerHistory } from '../../domain/interfaces/customer-history.interface';
import { IndicatorResult } from '../../domain/interfaces/indicator-result.interface';
export declare class IntervalIndicatorService {
    calculate(history: CustomerHistory, windowDays: number, thresholds: {
        ok: number;
        attention: number;
        critical: number;
    }): IndicatorResult;
    private calculateAverageInterval;
}
