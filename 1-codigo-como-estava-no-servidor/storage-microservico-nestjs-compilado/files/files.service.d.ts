import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { File as FileModel } from '@prisma/client';
export declare class FilesService {
    private prisma;
    private storage;
    constructor(prisma: PrismaService, storage: StorageService);
    private normalizeFileName;
    upload(file: Express.Multer.File, folder?: string, opts?: {
        compress?: boolean;
    }): Promise<FileModel>;
    getById(id: string): Promise<{
        id: string;
        driver: import(".prisma/client").$Enums.StorageDriver;
        bucket: string | null;
        key: string;
        path: string | null;
        originalName: string;
        mimeType: string;
        size: number;
        etag: string | null;
        checksum: string | null;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteById(id: string): Promise<{
        ok: boolean;
    }>;
}
