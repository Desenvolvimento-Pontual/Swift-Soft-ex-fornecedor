import { WebSocketServer as WSServer, WebSocket } from 'ws';
export type ScopedRealtime = {
    log: (message: string, meta?: any) => void;
    phase: (code: string, label?: string, meta?: any) => void;
    ai: (reason: string, meta?: any) => void;
    console: () => (message: string, meta?: any) => void;
};
export declare class RealtimeService {
    private server?;
    private readonly userToClients;
    private readonly clientToUser;
    setServer(server: WSServer): void;
    registerClient(userId: string, client: WebSocket): void;
    unregisterClient(client: WebSocket): void;
    emitToClient(client: WebSocket, event: string, payload: any): void;
    emitToAll(event: string, payload: any): void;
    emitToUser(userId: string, event: string, payload: any): void;
    scoped(userId: string, runId?: string): ScopedRealtime;
}
