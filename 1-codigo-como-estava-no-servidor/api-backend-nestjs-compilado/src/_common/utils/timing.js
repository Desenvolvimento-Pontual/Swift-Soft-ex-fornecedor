"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startTimer = startTimer;
exports.since = since;
exports.now = now;
const N = BigInt(1_000_000);
function startTimer(ctx = {}) {
    const base = process.hrtime.bigint();
    const log = (label, extra = {}) => {
        const now = process.hrtime.bigint();
        const t_ms = Number((now - base) / N);
        const payload = {
            t_ms,
            label,
            traceId: ctx.traceId,
            scope: ctx.scope,
            ...extra,
        };
        const L = ctx.logger || console;
        const lvl = ctx.level || 'debug';
        (L[lvl] || L.log).call(L, `[⏱] ${ctx.scope || ''} ${label}`, JSON.stringify(payload));
        return t_ms;
    };
    return { log, end: (extra = {}) => log('end', extra) };
}
function since(t0) {
    return Number((process.hrtime.bigint() - t0) / N);
}
function now() {
    return process.hrtime.bigint();
}
//# sourceMappingURL=timing.js.map