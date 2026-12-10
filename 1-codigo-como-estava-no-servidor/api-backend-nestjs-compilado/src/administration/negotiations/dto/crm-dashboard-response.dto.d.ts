export type DashboardDependencyStatus = 'dependente_de_integracao' | 'dependente_de_modulo' | 'nao_so_dashboard' | 'implementado' | 'implementado_parcial';
export type DashboardDependencyBlock = {
    status: DashboardDependencyStatus;
    message: string;
    [key: string]: unknown;
};
export type CrmDashboardResponseDto = {
    period: {
        startDate: string;
        endDate: string;
        groupBy: 'monthly' | 'quarterly';
    };
    indicadores: {
        volumeVendas: number;
        volumeTotalVendas: {
            litros: number;
            reais: number;
        };
        receitaLiquidaTotal: number;
        margemContribuicaoMediaPercent: number;
        ticketMedioPorCliente: number;
        ticketMedioPorClienteDetalhado: {
            emReais: number;
            emLitros: number;
        };
        clientesAtivosNoPeriodo: number;
    };
    receitaLiquidaPorProduto: Array<{
        productId: string;
        productName: string;
        revenue: number;
        soldVolume: number;
        avgMarginPercent: number;
    }>;
    participacaoPorProduto: Array<{
        productId: string;
        productName: string;
        revenue: number;
        soldVolume: number;
        avgMarginPercent: number;
        sharePercent: number;
    }>;
    produtosMaiorParticipacaoFaturamento: Array<{
        productId: string;
        productName: string;
        revenue: number;
        soldVolume: number;
        avgMarginPercent: number;
        sharePercent: number;
    }>;
    receitaPorRegiao: Array<{
        region: string;
        netRevenue: number;
        soldVolume: number;
        contributionMarginPercent: number;
    }>;
    regioesMaisRelevantes: {
        porVolume: Array<{
            region: string;
            netRevenue: number;
            soldVolume: number;
            contributionMarginPercent: number;
        }>;
        porRentabilidade: Array<{
            region: string;
            netRevenue: number;
            soldVolume: number;
            contributionMarginPercent: number;
        }>;
    };
    sazonalidade: {
        mesPicoVolume: number | null;
        serie: Array<{
            month: number;
            avgVolume: number;
            avgRevenue: number;
            totalVolume: number;
            totalRevenue: number;
        }>;
    };
    evolucaoMesAMes: Array<{
        month: string;
        soldVolume: number;
        netRevenue: number;
    }>;
    comparativoYoY: {
        anoAnterior: {
            startDate: string;
            endDate: string;
            soldVolume: number;
            netRevenue: number;
        };
        anoAtual: {
            soldVolume: number;
            netRevenue: number;
        };
        variacaoPercentualVolume: number | null;
        variacaoPercentualReceita: number | null;
    };
    vendasMediasPorVendedor: Array<{
        sellerId: string;
        sellerName: string;
        salesCount: number;
        averageRevenue: number;
        averageVolume: number;
    }>;
    taxaFidelizacaoClientes: {
        mediaPercent: number | null;
        serie: Array<{
            month: string;
            retentionPercent: number | null;
        }>;
    };
    margemMediaPorProduto: Array<{
        productId: string;
        productName: string;
        avgMarginPercent: number;
    }>;
    perfilCarteiraClientes: {
        byType: Array<{
            profile: 'COMPANY' | 'PERSON';
            negotiations: number;
            percent: number;
        }>;
        observacao: string;
    };
    concentracaoClientes: {
        hhi: number;
        top1Percent: number;
        top5Percent: number;
        top10Percent: number;
    };
    participacaoTop10Clientes: {
        top10: Array<{
            customerId: string;
            customerName: string;
            netRevenue: number;
            soldVolume: number;
            participationPercent: number;
        }>;
        top10Revenue: number;
        top10SharePercent: number;
    };
    novosClientesAdquiridosPeriodo: {
        count: number;
        customers: Array<{
            customerId: string;
            customerName: string;
            firstPurchaseAt: string;
        }>;
        regra: string;
    };
    churnClientes: {
        regraDiasSemCompra: number;
        churnedCustomers: number;
        baseClientesAnteriores: number;
        churnRatePercent: number | null;
    };
    taxaConversao: {
        regra: string;
        converted: number;
        total: number;
        conversionPercent: number | null;
        wonFlagInPayload: number;
    };
    crossSelling: {
        topPairs: Array<{
            productAId: string;
            productAName: string;
            productBId: string;
            productBName: string;
            sharedCustomers: number;
        }>;
    };
    metas: DashboardDependencyBlock;
    oportunidadesExpansao: DashboardDependencyBlock;
    expansaoCarteiraClientes: DashboardDependencyBlock;
    revisaoPlanoMetas: DashboardDependencyBlock;
    reforcoEquipeComercial: DashboardDependencyBlock;
    incentivoBonificacao: DashboardDependencyBlock;
    expansaoTerritorialPlanejada: DashboardDependencyBlock;
    contratosLongoPrazo: DashboardDependencyBlock;
    focoClientesAltoPotencial: DashboardDependencyBlock;
    campanhasFidelizacao: DashboardDependencyBlock;
    apoioInteligenciaMercado: DashboardDependencyBlock;
    comparativoMensalTrimestral: {
        periodoAnterior: {
            startDate: string;
            endDate: string;
            soldVolume: number;
        };
        periodoAtual: {
            soldVolume: number;
        };
        variacaoPercentualVolume: number | null;
        series: Array<{
            period: string;
            soldVolume: number;
            netRevenue: number;
        }>;
    };
    evolucaoBaseClientesAtivos: Array<{
        month: string;
        activeCustomers: number;
    }>;
    observacoesFonteDados: string[];
};
