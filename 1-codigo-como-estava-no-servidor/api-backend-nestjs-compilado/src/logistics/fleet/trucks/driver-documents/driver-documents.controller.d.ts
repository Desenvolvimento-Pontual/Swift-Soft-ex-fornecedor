import { Request, Response } from 'express';
import { CreateDriverDocumentDto, DriverDocumentPaginationDto, UpdateDriverDocumentDto } from './driver-documents.schema';
import { DriverDocumentsService } from './driver-documents.service';
export declare class DriverDocumentsController {
    private readonly service;
    constructor(service: DriverDocumentsService);
    create(photo: any, body: CreateDriverDocumentDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-driver-document.entity").FleetDriverDocument;
    }>;
    list(query: DriverDocumentPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-driver-document.entity").FleetDriverDocument[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    update(id: string, photo: any, body: UpdateDriverDocumentDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-driver-document.entity").FleetDriverDocument;
    }>;
    preview(id: string, requesterId: string, download: string | undefined, req: Request, res: Response): Promise<void | Response<any, Record<string, any>>>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
