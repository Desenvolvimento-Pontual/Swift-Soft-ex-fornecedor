"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReasoningLogger = void 0;
exports.makeReasoning = makeReasoning;
const common_1 = require("@nestjs/common");
class ReasoningLogger {
    constructor(scope, traceId) {
        this.scope = scope;
        this.traceId = traceId;
        this.base = new common_1.Logger('REASONING');
    }
    step(message, step, details) {
        const payload = {
            type: 'reasoning',
            scope: this.scope,
            traceId: this.traceId,
            step,
            message,
            details,
        };
        this.base.log(JSON.stringify(payload));
    }
    end(status = 'ok', details) {
        const payload = {
            type: 'reasoning',
            scope: this.scope,
            traceId: this.traceId,
            status,
            message: status === 'ok' ? 'Concluído.' : 'Finalizado.',
            details,
        };
        this.base.log(JSON.stringify(payload));
    }
    error(userMessage, details) {
        const payload = {
            type: 'reasoning',
            scope: this.scope,
            traceId: this.traceId,
            status: 'error',
            message: userMessage,
            details,
        };
        this.base.error(JSON.stringify(payload));
    }
}
exports.ReasoningLogger = ReasoningLogger;
function makeReasoning(scope, traceId) {
    return new ReasoningLogger(scope, traceId);
}
//# sourceMappingURL=reasoning.logger.js.map