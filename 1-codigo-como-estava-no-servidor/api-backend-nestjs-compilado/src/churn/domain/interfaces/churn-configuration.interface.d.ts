import { AggregationStrategy } from '../enums/aggregation-strategy.enum';
export interface ChurnConfig {
    version: number;
    effectiveFrom: Date;
    effectiveTo: Date | null;
    windowDays: number;
    strategy: AggregationStrategy;
    thresholds: {
        volume: {
            ok: number;
            attention: number;
            critical: number;
        };
        interval: {
            ok: number;
            attention: number;
            critical: number;
        };
        frequency: {
            ok: number;
            attention: number;
            critical: number;
        };
        mix: {
            ok: number;
            attention: number;
            critical: number;
        };
    };
    weights: {
        volume: number;
        interval: number;
        frequency: number;
        mix: number;
    };
    scoreThresholds: {
        attention: number;
        risk: number;
    };
    author: string;
    notes: string;
}
