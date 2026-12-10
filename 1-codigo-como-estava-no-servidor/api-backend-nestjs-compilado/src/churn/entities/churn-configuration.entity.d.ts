export declare class ChurnConfiguration {
    id: number;
    version: number;
    effectiveFrom: Date;
    effectiveTo: Date | null;
    windowDays: number;
    strategy: string;
    thresholds: any;
    weights: any;
    scoreThresholds: any;
    author: string;
    notes: string;
    createdAt: Date;
}
