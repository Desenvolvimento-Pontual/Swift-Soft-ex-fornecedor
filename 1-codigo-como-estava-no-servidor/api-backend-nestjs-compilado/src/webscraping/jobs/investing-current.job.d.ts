import { OnModuleInit } from '@nestjs/common';
import { WebscrapingService } from '../webscraping.service';
export declare class InvestingCurrentJob implements OnModuleInit {
    private readonly webscrapingService;
    constructor(webscrapingService: WebscrapingService);
    onModuleInit(): Promise<void>;
    runEveryMinute(): Promise<void>;
}
