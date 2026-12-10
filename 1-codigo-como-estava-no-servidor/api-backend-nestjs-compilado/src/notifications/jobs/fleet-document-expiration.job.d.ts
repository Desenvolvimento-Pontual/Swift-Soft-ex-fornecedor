import { Repository } from 'typeorm';
import { Notification } from '../notification.entity';
import { User } from '../../administration/users/user.entity';
import { FleetTruckDocuments } from '../../logistics/fleet/trucks/truck-documents/entities/fleet-truck-documents.entity';
import { FleetDriverDocument } from '../../logistics/fleet/trucks/driver-documents/entities/fleet-driver-document.entity';
import { NotificationsService } from '../notifications.service';
export declare class FleetDocumentExpirationJob {
    private readonly notificationRepo;
    private readonly userRepo;
    private readonly truckDocRepo;
    private readonly driverDocRepo;
    private readonly notificationsService;
    private readonly logger;
    private readonly superRule;
    private readonly recipientRules;
    constructor(notificationRepo: Repository<Notification>, userRepo: Repository<User>, truckDocRepo: Repository<FleetTruckDocuments>, driverDocRepo: Repository<FleetDriverDocument>, notificationsService: NotificationsService);
    private toDateOnly;
    private daysUntil;
    private recipientUserIds;
    private alreadyNotifiedToday;
    private buildMessage;
    notifyFleetDocumentExpiration(): Promise<void>;
}
