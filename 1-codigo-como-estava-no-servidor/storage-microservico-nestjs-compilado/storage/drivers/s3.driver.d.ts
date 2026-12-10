import { StorageDriver, PutResult, GetStreamResult } from './storage-driver.interface';
export declare class S3StorageDriver implements StorageDriver {
    private client;
    private bucket;
    constructor(opts: {
        region: string;
        bucket: string;
        endpoint?: string;
        forcePathStyle?: boolean;
    });
    put({ key, body, contentType, contentLength }: {
        key: string;
        body: any;
        contentType?: string;
        contentLength?: number;
    }): Promise<PutResult>;
    getStream(key: string): Promise<GetStreamResult>;
    delete(key: string): Promise<void>;
}
