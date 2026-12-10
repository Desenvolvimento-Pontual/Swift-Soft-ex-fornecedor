export declare enum CrmGoalMetricKey {
    VOLUME = "volume_vendido",
    NET_REVENUE = "faturamento_liquido",
    CONTRIBUTION_MARGIN = "margem_contribuicao",
    NEW_CUSTOMERS = "novos_clientes",
    REGIONAL_GROWTH = "crescimento_regional",
    PRODUCT_MARGIN = "margem_produto",
    INADIMPLENCIA_MAXIMA = "inadimplencia_maxima",
    NPS = "nps"
}
export declare enum CrmGoalScopeType {
    GLOBAL = "GLOBAL",
    PRODUCT = "PRODUCT",
    REGION = "REGION",
    SEGMENT = "SEGMENT"
}
export declare enum CrmGoalDirection {
    HIGHER_IS_BETTER = "HIGHER_IS_BETTER",
    LOWER_IS_BETTER = "LOWER_IS_BETTER"
}
export declare class CrmGoal {
    id: string;
    name: string;
    metricKey: CrmGoalMetricKey;
    scopeType: CrmGoalScopeType;
    scopeRef: string | null;
    periodStart: Date;
    periodEnd: Date;
    targetValue: string;
    direction: CrmGoalDirection;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
