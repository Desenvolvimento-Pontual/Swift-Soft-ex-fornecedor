export type NegotiationMarketSnapshotKind = 'started' | 'concluded';
export declare class NegotiationMarketIndicatorsSnapshot {
    id: string;
    negotiationId: string;
    snapshotKind: NegotiationMarketSnapshotKind;
    assetKey: string;
    value: number | null;
    valueText: string | null;
    marketScrapedAt: Date | null;
    createdAt: Date;
}
