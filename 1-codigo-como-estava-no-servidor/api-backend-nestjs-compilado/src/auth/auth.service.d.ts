import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../administration/users/users.service';
import { I18nService } from 'nestjs-i18n';
import { SecurityAlertsService } from './security-alerts.service';
import { AccountBlockService } from './account-block.service';
import { Repository, DataSource } from 'typeorm';
import { RefreshToken } from './refresh-token.entity';
import { User } from '../administration/users/user.entity';
import { BlacklistedDevice } from './blacklisted-device.entity';
import { TrustedDevice } from './trusted-device.entity';
export declare class AuthService {
    private jwt;
    private usersService;
    private i18n;
    private alerts;
    private blocks;
    private dataSource;
    private rtRepo;
    private usersRepo;
    private blRepo;
    private wlRepo;
    private readonly logger;
    constructor(jwt: JwtService, usersService: UsersService, i18n: I18nService, alerts: SecurityAlertsService, blocks: AccountBlockService, dataSource: DataSource, rtRepo: Repository<RefreshToken>, usersRepo: Repository<User>, blRepo: Repository<BlacklistedDevice>, wlRepo: Repository<TrustedDevice>);
    private getLang;
    private isLoginSecurityStrict;
    private signAccessToken;
    validateUser(email: string, password: string): Promise<User>;
    login(email: string, password: string, reqId?: string, ip?: string, ua?: string): Promise<{
        message: string;
        data: {
            user: any;
            accessToken: string;
            refreshToken: string;
        };
    }>;
    refresh(providedRt: string, reqId?: string, ip?: string, ua?: string): Promise<{
        message: string;
        data: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    logout(userId: string, providedRt?: string, reqId?: string, ip?: string): Promise<{
        message: string;
    }>;
    cleanupExpiredTokens(): Promise<number>;
}
