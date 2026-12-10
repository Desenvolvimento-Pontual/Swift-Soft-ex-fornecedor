import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { UpdateCompanyInput } from './companies.schema';
import { Company } from './company.entity';
import { User } from '../users/user.entity';
export declare class CompaniesService {
    private companyRepo;
    private userRepo;
    private i18n;
    constructor(companyRepo: Repository<Company>, userRepo: Repository<User>, i18n: I18nService);
    private get lang();
    private readonly SELECT;
    private resolveCompanyIdFor;
    getMyCompany(userId: string): Promise<{
        message: string;
        data: Company;
    }>;
    updateMyCompany(userId: string, data: UpdateCompanyInput): Promise<{
        message: string;
        data: Company;
    }>;
}
