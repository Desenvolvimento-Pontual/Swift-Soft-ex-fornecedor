import { OnModuleInit } from '@nestjs/common';
import { ConfigurationRepository } from './infrastructure/repositories/configuration.repository';
export declare class ChurnModule implements OnModuleInit {
    private configRepo;
    constructor(configRepo: ConfigurationRepository);
    onModuleInit(): Promise<void>;
}
