import { WhatsAppService } from '../whatsapp/whatsapp.service';
import { Repository } from 'typeorm';
import { User } from '../../administration/users/user.entity';
export interface TrackingData {
    projectId: string;
    projectName: string;
    customerName: string;
    scopeName?: string;
    contractTitle?: string;
    badge?: string;
    currentStage: 'projeto' | 'escopo' | 'escopo-finalizado' | 'contrato' | 'contrato-finalizado' | 'contrato-assinado';
    projectCreatedAt?: Date;
    scopeCreatedAt?: Date;
    scopeFinalizedAt?: Date;
    contractCreatedAt?: Date;
    contractFinalizedAt?: Date;
    contractSignedAt?: Date;
}
export declare class TrackingService {
    private readonly whatsappService;
    private readonly userRepo;
    private readonly logger;
    private readonly tempDir;
    private readonly pendingSends;
    constructor(whatsappService: WhatsAppService, userRepo: Repository<User>);
    private formatDate;
    private generateTrackingHTML;
    private getEtaMessage;
    private getHTMLTemplate;
    private generateScreenshot;
    sendTrackingByWhatsApp(phoneNumber: string, data: TrackingData, caption?: string): Promise<void>;
    sendTrackingToUsers(userIds: string[], data: TrackingData, caption?: string): Promise<void>;
}
