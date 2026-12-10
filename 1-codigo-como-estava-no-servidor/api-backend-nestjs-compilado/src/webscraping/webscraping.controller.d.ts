import { WebscrapingService } from './webscraping.service';
export declare class WebscrapingController {
    private readonly webscrapingService;
    constructor(webscrapingService: WebscrapingService);
    getInvestingAll(): Promise<any>;
    getInvestingNews(limit?: string): Promise<any>;
    getInvestingAssets(): Promise<any>;
    getInvestingCurrent(): Promise<any>;
    getInvestingCurrentHistory(assetId?: string, limit?: string): Promise<import("./investing-asset-current.entity").InvestingAssetCurrent[]>;
    getInvestingAssetById(id: string): Promise<any>;
}
