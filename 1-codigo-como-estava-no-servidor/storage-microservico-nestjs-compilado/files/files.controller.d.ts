import { Response } from 'express';
import { FilesService } from './files.service';
import { UploadFileDto } from './dto/upload-file.dto';
import { StorageService } from '../storage/storage.service';
import { ConfigService } from '@nestjs/config';
export declare class FilesController {
    private files;
    private storage;
    private maxFileBytes;
    constructor(files: FilesService, storage: StorageService, cfg: ConfigService);
    upload(file: Express.Multer.File, dto: UploadFileDto): Promise<{
        streamUrl: string;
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
    meta(id: string): Promise<{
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
    stream(id: string, download: string, res: Response): Promise<void>;
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
