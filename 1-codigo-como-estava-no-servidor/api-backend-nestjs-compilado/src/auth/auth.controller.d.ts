import { AuthService } from './auth.service';
import { LoginDto, ForgotPasswordDto, ResetPasswordDto, ChangePasswordDto, UpdateMeDto } from './auth.schema';
import { I18nService } from 'nestjs-i18n';
import { Response, Request } from 'express';
import { SecurityAlertsService } from './security-alerts.service';
import { AccountBlockService } from './account-block.service';
import { RedisService } from '../_common/redis/redis.service';
import { Repository } from 'typeorm';
import { Company } from '../administration/company/company.entity';
import { TrustedDevice } from './trusted-device.entity';
import { BlacklistedDevice } from './blacklisted-device.entity';
import { User } from '../administration/users/user.entity';
import { WhitelistListDto, BlacklistListDto } from './devices.schema';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../administration/users/users.service';
import { RolesService } from '../administration/roles/roles.service';
import { BlocksListDto, BlocksHistoryListDto } from './blocks.schema';
export declare class AuthController {
    private auth;
    private i18n;
    private alerts;
    private blocks;
    private redis;
    private companies;
    private trustedRepo;
    private blackRepo;
    private usersRepo;
    private jwtService;
    private usersService;
    private rolesService;
    constructor(auth: AuthService, i18n: I18nService, alerts: SecurityAlertsService, blocks: AccountBlockService, redis: RedisService, companies: Repository<Company>, trustedRepo: Repository<TrustedDevice>, blackRepo: Repository<BlacklistedDevice>, usersRepo: Repository<User>, jwtService: JwtService, usersService: UsersService, rolesService: RolesService);
    login(body: LoginDto, req: Request, res: Response): Promise<{
        serviceToken: string;
        user: any;
        expiresIn: {
            hours: number;
            minutes: number;
            seconds: number;
        };
    }>;
    refresh(req: Request, res: Response): Promise<{
        message: string;
        data: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    logout(req: any, res: Response): Promise<{
        message: string;
    }>;
    me(userId: string, req: any): Promise<{
        data: any;
        expiresIn: {
            hours: number;
            minutes: number;
            seconds: number;
        };
    }>;
    unlockApi(body: {
        token: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    verifyApi(body: {
        token: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    approveDeviceApi(body: {
        token: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    resendApprove(body: {
        email: string;
    }, req: Request): Promise<{
        message: string;
        debug?: undefined;
    } | {
        message: string;
        debug: void | {
            approveUrl: string;
            blockUrl: string;
            devHash: string;
        };
    }>;
    testEmailConfig(): Promise<{
        smtp: {
            host: string;
            port: string;
            secure: string;
            user: string;
            pass: string;
        };
        mail: {
            from: string;
        };
        app: {
            webUrl: string;
        };
    }>;
    clearEmailDedupe(email: string): Promise<{
        error: string;
        success?: undefined;
        message?: undefined;
        email?: undefined;
    } | {
        success: boolean;
        message: string;
        email: string;
        error?: undefined;
    }>;
    checkToken(body: {
        type: 'verify' | 'unlock' | 'approve' | 'reject' | 'report' | 'reset';
        token: string;
    }): Promise<{
        valid: boolean;
        reason: string;
    }>;
    forgotPassword(body: ForgotPasswordDto, req: Request): Promise<{
        message: string;
    }>;
    resetPassword(body: ResetPasswordDto, req: Request): Promise<{
        message: string;
    }>;
    rejectDeviceApi(body: {
        token: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    listWhitelist(req: any, q: WhitelistListDto): Promise<{
        message: string;
        data: TrustedDevice[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    listBlacklist(req: any, q: BlacklistListDto): Promise<{
        message: string;
        data: BlacklistedDevice[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    listWhitelistHistory(req: any, q: WhitelistListDto): Promise<{
        message: string;
        data: TrustedDevice[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    listBlacklistHistory(req: any, q: BlacklistListDto): Promise<{
        message: string;
        data: BlacklistedDevice[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    removeWhitelist(req: any, id: string): Promise<{
        message: string;
        ok: boolean;
    }>;
    removeBlacklist(req: any, id: string): Promise<{
        message: string;
        ok: boolean;
    }>;
    restoreWhitelist(req: any, id: string): Promise<{
        message: string;
        ok: boolean;
    }>;
    restoreBlacklist(req: any, id: string): Promise<{
        message: string;
        ok: boolean;
    }>;
    reportLoginApi(body: {
        token: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    changePassword(userId: string, body: ChangePasswordDto, req: Request, res: Response): Promise<{
        message: string;
    }>;
    updateMe(userId: string, currentEmail: string, body: UpdateMeDto, req: Request, res: Response): Promise<{
        message: string;
        data: any;
    }>;
    blockByEmail(body: {
        email: string;
        reason?: string;
        until?: string | null;
    }, adminId: string): Promise<{
        message: string;
        data: {
            blockedAt: string;
            blockedBy: string;
            reason: string;
            until: string;
            email: string;
        };
    }>;
    unblockByEmail(email: string, adminId: string): Promise<{
        message: string;
        data: {
            email: string;
        };
    }>;
    listBlocks(q: BlocksListDto): Promise<{
        message: string;
        data: import("./account-block.entity").AccountBlock[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    listBlockHistory(q: BlocksHistoryListDto): Promise<{
        message: string;
        data: import("./account-block-log.entity").AccountBlockLog[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
}
