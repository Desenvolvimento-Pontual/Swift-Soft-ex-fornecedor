import { CompaniesService } from './companies.service';
import { UpdateCompanyDto } from './companies.schema';
export declare class CompaniesController {
    private readonly companies;
    constructor(companies: CompaniesService);
    getMine(requesterId: string): Promise<{
        message: string;
        data: import("./company.entity").Company;
    }>;
    updateMine(body: UpdateCompanyDto, requesterId: string): Promise<{
        message: string;
        data: import("./company.entity").Company;
    }>;
}
