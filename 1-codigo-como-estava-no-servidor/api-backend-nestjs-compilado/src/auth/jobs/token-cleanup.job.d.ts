import { AuthService } from '../auth.service';
import { Repository } from 'typeorm';
import { RefreshToken } from '../refresh-token.entity';
export declare class TokenCleanupJob {
    private authService;
    private readonly refreshTokenRepo;
    private readonly logger;
    constructor(authService: AuthService, refreshTokenRepo: Repository<RefreshToken>);
    handleTokenCleanup(): Promise<void>;
}
