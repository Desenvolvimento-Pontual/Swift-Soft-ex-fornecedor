import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../_common/redis/redis.service';
import { MailService } from '../_common/mail/mail.service';
import { DataSource, Repository } from 'typeorm';
import { User } from '../administration/users/user.entity';
import { RefreshToken } from './refresh-token.entity';
import { TrustedDevice } from './trusted-device.entity';
import { BlacklistedDevice } from './blacklisted-device.entity';
export declare class SecurityAlertsService {
    private jwt;
    private redis;
    private mail;
    private dataSource;
    private readonly userRepo;
    private readonly refreshTokenRepo;
    private readonly trustedDeviceRepo;
    private readonly blacklistedDeviceRepo;
    private readonly logger;
    constructor(jwt: JwtService, redis: RedisService, mail: MailService, dataSource: DataSource, userRepo: Repository<User>, refreshTokenRepo: Repository<RefreshToken>, trustedDeviceRepo: Repository<TrustedDevice>, blacklistedDeviceRepo: Repository<BlacklistedDevice>);
    sendLoginUnlock(email: string, emailKeyHash: string, ipKeyHash?: string, subnet?: string, ua?: string): Promise<void>;
    unlockLogin(token: string): Promise<boolean>;
    reportSuspiciousLogin(token: string): Promise<boolean>;
    sendEmailVerification(userId: string, email: string, subnet?: string, ua?: string): Promise<void>;
    verifyEmail(token: string): Promise<boolean>;
    isTrustedDevice(userId: string, subnet: string, ua: string): Promise<{
        trusted: boolean;
        devHash: string;
    }>;
    sendNewDeviceApproval(userId: string, email: string, subnet: string, ua: string): Promise<{
        approveUrl: string;
        blockUrl: string;
        devHash: string;
    } | void>;
    approveDevice(token: string): Promise<boolean>;
    rejectDevice(token: string): Promise<boolean>;
    sendPasswordReset(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<boolean>;
}
