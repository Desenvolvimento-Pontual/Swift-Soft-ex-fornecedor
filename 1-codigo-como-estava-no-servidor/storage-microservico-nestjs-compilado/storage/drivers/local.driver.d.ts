import { StorageDriver, PutResult, GetStreamResult } from './storage-driver.interface';
import { Readable } from 'stream';
export declare class LocalStorageDriver implements StorageDriver {
    private root;
    constructor(root: string);
    private abs;
    put({ key, body }: {
        key: string;
        body: Buffer | Readable;
        contentType?: string;
        contentLength?: number;
    }): Promise<PutResult>;
    getStream(key: string): Promise<GetStreamResult>;
    delete(key: string): Promise<void>;
    exists(key: string): Promise<boolean>;
}
