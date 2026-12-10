"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseNegotiationStockPayload = parseNegotiationStockPayload;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function isUuid(v) {
    return UUID_RE.test(v);
}
function normalizeLotCode(v) {
    if (v === undefined || v === null)
        return null;
    const s = String(v).trim();
    return s.length ? s : null;
}
function parseNegotiationStockPayload(payload) {
    if (!payload || typeof payload !== 'object')
        return null;
    const stock = payload.stock;
    if (!stock || typeof stock !== 'object')
        return null;
    const s = stock;
    const productId = s.productId;
    const facilityId = s.facilityId;
    const qty = s.quantityLiters20c;
    if (typeof productId !== 'string' || !isUuid(productId))
        return null;
    if (typeof facilityId !== 'string' || !isUuid(facilityId))
        return null;
    const n = typeof qty === 'number' ? qty : Number(qty);
    if (!Number.isFinite(n) || n <= 0)
        return null;
    let tankId = undefined;
    if (typeof s.tankId === 'string') {
        if (!isUuid(s.tankId))
            return null;
        tankId = s.tankId;
    }
    else if (s.tankId === null)
        tankId = null;
    return {
        productId,
        facilityId,
        quantityLiters20c: n,
        tankId,
        lotCode: normalizeLotCode(s.lotCode),
    };
}
//# sourceMappingURL=negotiation-stock.contract.js.map