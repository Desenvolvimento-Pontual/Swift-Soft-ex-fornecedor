import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export interface SendMessageOptions {
    phoneNumber: string;
    text?: string;
    imagePath?: string;
    imageUrl?: string;
    caption?: string;
}
export declare class WhatsAppService implements OnModuleInit {
    private config;
    private readonly logger;
    private client;
    private isReady;
    private sessionPath;
    constructor(config: ConfigService);
    private get isWhatsAppEnabled();
    onModuleInit(): Promise<void>;
    private initializeClient;
    private ensureReady;
    private formatPhoneNumber;
    private sendMessageWithRetry;
    sendText(phoneNumber: string, text: string): Promise<void>;
    sendImage(phoneNumber: string, imagePath: string, caption?: string): Promise<void>;
    sendImageFromUrl(phoneNumber: string, imageUrl: string, caption?: string): Promise<void>;
    sendMessage(options: SendMessageOptions): Promise<void>;
    isClientReady(): boolean;
    disconnect(): Promise<void>;
}
