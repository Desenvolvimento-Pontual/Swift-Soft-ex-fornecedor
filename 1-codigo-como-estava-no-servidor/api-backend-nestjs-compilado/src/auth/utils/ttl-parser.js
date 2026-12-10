"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseTTL = parseTTL;
exports.addTTLToDate = addTTLToDate;
function parseTTL(ttl) {
    const match = ttl.match(/^(\d+)(ms|s|m|h|d)$/);
    if (!match) {
        throw new Error(`Invalid TTL format: ${ttl}. Expected format: <number><unit> (e.g., "15m", "2h", "7d")`);
    }
    const value = parseInt(match[1], 10);
    const unit = match[2];
    switch (unit) {
        case 'ms':
            return value;
        case 's':
            return value * 1000;
        case 'm':
            return value * 60 * 1000;
        case 'h':
            return value * 60 * 60 * 1000;
        case 'd':
            return value * 24 * 60 * 60 * 1000;
        default:
            throw new Error(`Unknown TTL unit: ${unit}`);
    }
}
function addTTLToDate(ttl) {
    const ms = parseTTL(ttl);
    return new Date(Date.now() + ms);
}
//# sourceMappingURL=ttl-parser.js.map