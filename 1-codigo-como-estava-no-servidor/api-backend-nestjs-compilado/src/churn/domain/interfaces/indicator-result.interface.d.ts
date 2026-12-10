import { IndicatorState } from '../enums/indicator-state.enum';
export interface IndicatorResult {
    metric: number | null;
    state: IndicatorState;
    rawData?: any;
}
