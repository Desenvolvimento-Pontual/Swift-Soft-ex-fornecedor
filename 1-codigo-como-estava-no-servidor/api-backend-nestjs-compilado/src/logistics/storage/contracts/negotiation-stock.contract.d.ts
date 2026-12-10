export type NegotiationStockPayload = {
    productId: string;
    quantityLiters20c: number;
    facilityId: string;
    tankId?: string | null;
    lotCode?: string | null;
};
export declare function parseNegotiationStockPayload(payload: unknown): NegotiationStockPayload | null;
