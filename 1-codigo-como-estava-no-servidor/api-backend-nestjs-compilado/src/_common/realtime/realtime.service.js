"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeService = void 0;
const common_1 = require("@nestjs/common");
const ws_1 = require("ws");
let RealtimeService = class RealtimeService {
    constructor() {
        this.userToClients = new Map();
        this.clientToUser = new Map();
    }
    setServer(server) {
        this.server = server;
    }
    registerClient(userId, client) {
        let set = this.userToClients.get(userId);
        if (!set) {
            set = new Set();
            this.userToClients.set(userId, set);
        }
        set.add(client);
        this.clientToUser.set(client, userId);
    }
    unregisterClient(client) {
        const userId = this.clientToUser.get(client);
        if (!userId)
            return;
        this.clientToUser.delete(client);
        const set = this.userToClients.get(userId);
        if (set) {
            set.delete(client);
            if (set.size === 0)
                this.userToClients.delete(userId);
        }
    }
    emitToClient(client, event, payload) {
        if (client.readyState !== ws_1.WebSocket.OPEN)
            return;
        try {
            const frame = JSON.stringify({ event, data: payload });
            client.send(frame);
        }
        catch {
        }
    }
    emitToAll(event, payload) {
        if (!this.server)
            return;
        const frame = JSON.stringify({ event, data: payload });
        this.server.clients.forEach((ws) => {
            if (ws.readyState === ws_1.WebSocket.OPEN) {
                try {
                    ws.send(frame);
                }
                catch {
                }
            }
        });
    }
    emitToUser(userId, event, payload) {
        const set = this.userToClients.get(userId);
        if (!set || set.size === 0)
            return;
        const frame = JSON.stringify({ event, data: payload });
        for (const ws of set) {
            if (ws.readyState === ws_1.WebSocket.OPEN) {
                try {
                    ws.send(frame);
                }
                catch {
                }
            }
        }
    }
    scoped(userId, runId) {
        const emit = (payload) => this.emitToUser(userId, 'case:progress', payload);
        const base = () => ({
            ts: new Date().toISOString(),
            runId: runId ?? null,
        });
        const log = (message, meta) => emit({ ...base(), kind: 'log', message, meta: meta ?? null });
        const phase = (code, label, meta) => emit({
            ...base(),
            kind: 'phase',
            code,
            message: label ? `Fase ${code}: ${label}` : `Fase ${code}`,
            meta: meta ?? null,
        });
        const ai = (reason, meta) => emit({
            ...base(),
            kind: 'ai',
            message: `Analisando... ${reason}`,
            meta: meta ?? null,
        });
        const consoleFn = () => (message, meta) => log(message, meta);
        return { log, phase, ai, console: consoleFn };
    }
};
exports.RealtimeService = RealtimeService;
exports.RealtimeService = RealtimeService = __decorate([
    (0, common_1.Injectable)()
], RealtimeService);
//# sourceMappingURL=realtime.service.js.map