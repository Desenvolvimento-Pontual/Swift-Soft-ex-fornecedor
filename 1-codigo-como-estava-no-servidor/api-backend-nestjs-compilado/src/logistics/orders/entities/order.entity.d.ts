import { Negotiation } from '../../../administration/negotiations/negotiation.entity';
export declare enum OrderStatus {
    PENDING = "PENDING",
    EM_ROTA = "EM ROTA",
    CONCLUIDA = "CONCLUIDA",
    PLANEJADA = "PLANEJADA",
    ATRASADA = "ATRASADA"
}
export declare class Order {
    id: string;
    name: string;
    description: string | null;
    status: OrderStatus;
    negotiationId: string;
    negotiation?: Negotiation;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
