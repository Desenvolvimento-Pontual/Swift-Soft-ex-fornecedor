import { Funnel } from '../funnels/funnels.entity';
export declare class Stage {
    id: string;
    funnelId: string | null;
    name: string;
    description: string | null;
    color: string | null;
    order: number;
    funnel?: Funnel | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
