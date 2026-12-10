"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const ws_1 = require("ws");
const jwt = __importStar(require("jsonwebtoken"));
const cookie = __importStar(require("cookie"));
const realtime_service_1 = require("./realtime.service");
const webscraping_service_1 = require("../../webscraping/webscraping.service");
const ALLOWLIST = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
let RealtimeGateway = class RealtimeGateway {
    constructor(rt, webscrapingService) {
        this.rt = rt;
        this.webscrapingService = webscrapingService;
    }
    afterInit(server) {
        this.rt.setServer(server);
    }
    extractToken(req) {
        req.__token_source = undefined;
        try {
            const u = new URL(req.url ?? '', 'http://local');
            const q = u.searchParams.get('token');
            if (q && q.trim()) {
                req.__token_source = 'query';
                return q.trim();
            }
        }
        catch { }
        const authHeader = String(req.headers?.authorization ?? '');
        if (authHeader.startsWith('Bearer ')) {
            const token = authHeader.slice(7).trim();
            if (token) {
                req.__token_source = 'authorization';
                return token;
            }
        }
        const rawCookie = req.headers?.cookie;
        if (rawCookie) {
            try {
                const parsed = cookie.parse(rawCookie);
                const value = parsed['access_token'];
                if (typeof value === 'string' && value.trim()) {
                    req.__token_source = 'cookie';
                    return decodeURIComponent(value.trim());
                }
            }
            catch { }
        }
        const proto = String(req.headers?.['sec-websocket-protocol'] ?? '');
        if (proto) {
            const parts = proto
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
            const bearerIdx = parts.findIndex((p) => p.toLowerCase() === 'bearer');
            if (bearerIdx >= 0 && parts[bearerIdx + 1]) {
                req.__token_source = 'subprotocol';
                return parts[bearerIdx + 1];
            }
            if (parts.length === 1 && parts[0].length > 20) {
                req.__token_source = 'subprotocol';
                return parts[0];
            }
        }
        return null;
    }
    handleConnection(client, ...args) {
        const req = args[0];
        const origin = String(req.headers?.origin ?? '');
        if (process.env.NODE_ENV === 'production' && ALLOWLIST.length) {
            if (!origin || !ALLOWLIST.includes(origin)) {
                this.close(client, 4403, 'CORS origin not allowed');
                return;
            }
        }
        try {
            const token = this.extractToken(req);
            if (!token) {
                console.warn('[ws] unauthorized: no token', {
                    path: req.url,
                    origin: req.headers.origin,
                });
                this.close(client, 4401, 'Unauthorized');
                return;
            }
            const secret = process.env.ACCESS_TOKEN_SECRET;
            if (!secret) {
                this.close(client, 4500, 'Server misconfig');
                return;
            }
            const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
            const userId = (payload?.userId ||
                payload?.sub ||
                payload?.id ||
                '').trim();
            if (!userId) {
                console.warn('[ws] unauthorized: no userId claim', {
                    source: req.__token_source,
                });
                this.close(client, 4401, 'Unauthorized');
                return;
            }
            client.userId = userId;
            this.rt.registerClient(userId, client);
            client.on('close', () => this.rt.unregisterClient(client));
            this.webscrapingService
                .getInvestingAll()
                .then((snapshot) => {
                this.rt.emitToClient(client, 'investing:snapshot', {
                    type: 'investing-snapshot',
                    payload: snapshot,
                });
            })
                .catch(() => {
            });
        }
        catch (error) {
            console.warn('[ws] unauthorized: jwt verify failed', {
                source: req.__token_source,
                err: error?.message,
            });
            this.close(client, 4401, 'Unauthorized');
        }
    }
    handleDisconnect(client) {
        this.rt.unregisterClient(client);
    }
    close(client, code, reason) {
        try {
            client.close(code, reason);
        }
        catch {
            client.terminate?.();
        }
    }
};
exports.RealtimeGateway = RealtimeGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", typeof (_a = typeof ws_1.WebSocketServer !== "undefined" && ws_1.WebSocketServer) === "function" ? _a : Object)
], RealtimeGateway.prototype, "server", void 0);
exports.RealtimeGateway = RealtimeGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({ path: '/ws' }),
    __metadata("design:paramtypes", [realtime_service_1.RealtimeService,
        webscraping_service_1.WebscrapingService])
], RealtimeGateway);
//# sourceMappingURL=realtime.gateway.js.map