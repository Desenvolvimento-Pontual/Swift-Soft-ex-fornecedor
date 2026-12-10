import { I18nService } from 'nestjs-i18n';
import { AccountBlockService } from '../account-block.service';
import { Repository } from 'typeorm';
import { User } from '../../administration/users/user.entity';
declare const JwtStrategy_base: new (...args: any) => any;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly userRepo;
    private i18n;
    private blocks;
    constructor(userRepo: Repository<User>, i18n: I18nService, blocks: AccountBlockService);
    validate(payload: any): Promise<{
        userId: string;
        email: string;
        name: string;
        exp: any;
    }>;
}
export {};
