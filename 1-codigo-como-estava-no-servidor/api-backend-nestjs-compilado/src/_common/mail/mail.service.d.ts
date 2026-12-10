import { MailerService } from '@nestjs-modules/mailer';
export declare class MailService {
    private mailer;
    private readonly logger;
    constructor(mailer: MailerService);
    sendLoginUnlockEmail(to: string, unlockUrl: string, blockUrl?: string): Promise<SentMessageInfo>;
    sendEmailVerificationEmail(to: string, verifyUrl: string): Promise<SentMessageInfo>;
    sendNewDeviceApprovalEmail(to: string, approveUrl: string, blockUrl: string, ipInfo?: string, uaInfo?: string): Promise<SentMessageInfo>;
    sendPasswordResetEmail(to: string, resetUrl: string): Promise<SentMessageInfo>;
}
