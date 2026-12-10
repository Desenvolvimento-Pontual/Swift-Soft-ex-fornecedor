import { ChurnStatus } from '../enums/churn-status.enum';
import { IndicatorResult } from './indicator-result.interface';
export interface ClassificationResult {
    status: ChurnStatus;
    score?: number;
    reasons: {
        volume: IndicatorResult;
        interval: IndicatorResult;
        frequency: IndicatorResult;
        mix: IndicatorResult;
    };
}
