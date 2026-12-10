import { Customer } from '../../customers/entities/customer.entity';
import { Negotiation } from '../../negotiations/negotiation.entity';
import { User } from '../../users/user.entity';
export declare enum SnapshotTrigger {
    NEGOTIATION_STAGE_CHANGE = "NEGOTIATION_STAGE_CHANGE",
    ALERT_GENERATED = "ALERT_GENERATED",
    MANUAL = "MANUAL"
}
export declare class CommercialSnapshot {
    id: string;
    trigger: SnapshotTrigger;
    negotiation?: Negotiation | null;
    company?: Customer | null;
    generatedBy?: User | null;
    negotiationStage: string | null;
    negotiationValue: number | null;
    avgVolumeLastNinetyDays: number | null;
    daysSinceLastPurchase: number | null;
    daysSinceLastContact: number | null;
    openTasksCount: number | null;
    metadata: Record<string, unknown> | null;
    createdAt: Date;
}
