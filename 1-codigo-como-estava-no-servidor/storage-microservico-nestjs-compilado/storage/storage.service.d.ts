import { StorageDriver } from './drivers/storage-driver.interface';
export declare class StorageService {
    private driver;
    constructor(driver: StorageDriver);
    putBuffer(buf: Buffer, opts: {
        key: string;
        contentType?: string;
    }): Promise<{
        checksum: string;
        key: string;
        bucket?: string;
        etag?: string;
        path?: string;
    }>;
    getStream(key: string): Promise<import("./drivers/storage-driver.interface").GetStreamResult>;
    delete(key: string): Promise<void>;
    private sha256;
    static buildKey(folder: string | undefined, uuid: string, originalName: string): string;
}
