import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from '@nestjs/websockets';
import { WebSocketServer as WSServer, WebSocket } from 'ws';
import { RealtimeService } from './realtime.service';
import { WebscrapingService } from '../../webscraping/webscraping.service';
export declare class RealtimeGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly rt;
    private readonly webscrapingService;
    server: WSServer;
    constructor(rt: RealtimeService, webscrapingService: WebscrapingService);
    afterInit(server: WSServer): void;
    private extractToken;
    handleConnection(client: WebSocket, ...args: any[]): void;
    handleDisconnect(client: WebSocket): void;
    private close;
}
