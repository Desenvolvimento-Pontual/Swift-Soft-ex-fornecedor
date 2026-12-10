import { Request, Response } from 'express';
import { TruckDocumentsService } from './truck-documents.service';
import { CreateTruckDocumentDto, TruckDocumentPaginationDto, UpdateTruckDocumentDto } from './truck-documents.schema';
export declare class TruckDocumentsController {
    private readonly truckDocumentsService;
    constructor(truckDocumentsService: TruckDocumentsService);
    private pickUploadedFile;
    create(files: {
        file?: any[];
        photo?: any[];
        document?: any[];
    }, body: CreateTruckDocumentDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-truck-documents.entity").FleetTruckDocuments;
    }>;
    findAll(query: TruckDocumentPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-truck-documents.entity").FleetTruckDocuments[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findOne(id: string, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-truck-documents.entity").FleetTruckDocuments;
    }>;
    preview(id: string, requesterId: string, download: string | undefined, req: Request, res: Response): Promise<void | Response<any, Record<string, any>>>;
    update(id: string, files: {
        file?: any[];
        photo?: any[];
        document?: any[];
    }, body: UpdateTruckDocumentDto, requesterId: string): Promise<{
        message: string;
        data: import("./entities/fleet-truck-documents.entity").FleetTruckDocuments;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
}
