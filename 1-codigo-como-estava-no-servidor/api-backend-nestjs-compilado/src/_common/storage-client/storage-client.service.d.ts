import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
export declare class StorageClientService {
    private http;
    private readonly apiKey;
    private readonly uploadTimeoutMs;
    private readonly logger;
    constructor(http: HttpService, cfg: ConfigService);
    upload(file: any, folder?: string, compress?: boolean, isPrivate?: boolean): Promise<any>;
    delete(fileId: string): Promise<any>;
    pipeStreamToResponse(fileId: string, res: any, opts?: string | {
        download?: string;
        range?: string;
    }): Promise<void>;
    getBuffer(fileId: string, download?: string): Promise<Buffer>;
    downloadBuffer(fileId: string, download?: string): Promise<Buffer>;
    getFileBuffer(fileId: string, download?: string): Promise<Buffer>;
}
