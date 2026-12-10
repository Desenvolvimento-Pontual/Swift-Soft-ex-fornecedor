import { OrchestratorService } from '../../application/services/orchestrator.service';
export declare class ChurnJob {
    private orchestrator;
    constructor(orchestrator: OrchestratorService);
    handleCron(): Promise<void>;
}
