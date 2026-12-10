import { Repository } from 'typeorm';
import { TrustedDevice } from '../trusted-device.entity';
export declare class DeviceCleanupJob {
    private readonly trustedDeviceRepo;
    private readonly logger;
    constructor(trustedDeviceRepo: Repository<TrustedDevice>);
    cleanupOldDevices(): Promise<void>;
}
