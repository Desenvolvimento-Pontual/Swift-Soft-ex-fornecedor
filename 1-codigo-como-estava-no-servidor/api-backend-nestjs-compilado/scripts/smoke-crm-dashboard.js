"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = require("fs");
const path_1 = require("path");
function loadDotEnv() {
    const envPath = (0, path_1.join)(process.cwd(), '.env');
    if (!(0, fs_1.existsSync)(envPath))
        return;
    for (const line of (0, fs_1.readFileSync)(envPath, 'utf8').split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#'))
            continue;
        const separator = trimmed.indexOf('=');
        if (separator < 1)
            continue;
        const key = trimmed.slice(0, separator).trim();
        const raw = trimmed.slice(separator + 1).trim();
        const value = raw.replace(/^["']|["']$/g, '');
        if (!process.env[key])
            process.env[key] = value;
    }
}
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
function assertFiniteNumber(value, label, min = 0) {
    assert(typeof value === 'number', `${label} deve ser number`);
    assert(Number.isFinite(value), `${label} deve ser finito`);
    assert(value >= min, `${label} deve ser >= ${min}`);
}
function assertPercent(value, label, nullable = true) {
    if (value === null && nullable)
        return;
    assertFiniteNumber(value, label, 0);
    assert(Number(value) <= 10000, `${label} esta fora de faixa esperada`);
}
async function requestJson(path, options) {
    const response = await fetch(`${options.baseUrl}${path}`, {
        method: options.method ?? 'GET',
        headers: {
            Accept: 'application/json',
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const text = await response.text();
    let json = null;
    try {
        json = text ? JSON.parse(text) : null;
    }
    catch {
        throw new Error(`${path} retornou JSON invalido: ${text.slice(0, 300)}`);
    }
    if (!response.ok) {
        throw new Error(`${path} retornou HTTP ${response.status}: ${JSON.stringify(json)}`);
    }
    return json;
}
function assertSortedByKey(rows, key, label) {
    const values = rows.map((row) => String(row[key] ?? ''));
    const sorted = [...values].sort((a, b) => a.localeCompare(b));
    assert(values.every((value, index) => value === sorted[index]), `${label} deve estar ordenado por ${key}`);
}
function validateCrmDashboard(payload, expectedGroupBy) {
    assert(payload && typeof payload === 'object', 'dashboard deve ser objeto');
    assert(payload.period?.groupBy === expectedGroupBy, 'groupBy inesperado');
    const indicadores = payload.indicadores;
    assert(indicadores && typeof indicadores === 'object', 'indicadores ausente');
    assertFiniteNumber(indicadores.volumeVendas, 'indicadores.volumeVendas');
    assertFiniteNumber(indicadores.receitaLiquidaTotal, 'indicadores.receitaLiquidaTotal');
    assertFiniteNumber(indicadores.margemContribuicaoMediaPercent, 'indicadores.margemContribuicaoMediaPercent', -100);
    assertFiniteNumber(indicadores.ticketMedioPorCliente, 'indicadores.ticketMedioPorCliente');
    assertFiniteNumber(indicadores.clientesAtivosNoPeriodo, 'indicadores.clientesAtivosNoPeriodo');
    assertFiniteNumber(indicadores.volumeTotalVendas?.litros, 'indicadores.volumeTotalVendas.litros');
    assertFiniteNumber(indicadores.volumeTotalVendas?.reais, 'indicadores.volumeTotalVendas.reais');
    assert(Array.isArray(payload.receitaLiquidaPorProduto), 'receita por produto');
    for (const [index, item] of payload.receitaLiquidaPorProduto.entries()) {
        assertFiniteNumber(item.revenue, `receitaLiquidaPorProduto[${index}].revenue`);
        assertFiniteNumber(item.soldVolume, `receitaLiquidaPorProduto[${index}].soldVolume`);
        assertFiniteNumber(item.avgMarginPercent, `receitaLiquidaPorProduto[${index}].avgMarginPercent`, -100);
    }
    assert(Array.isArray(payload.participacaoPorProduto), 'participacao por produto');
    const shareSum = payload.participacaoPorProduto.reduce((sum, item) => sum + Number(item.sharePercent ?? 0), 0);
    if (payload.participacaoPorProduto.length > 0) {
        assert(shareSum <= 100.5, 'soma de participacao por produto passou de 100%');
    }
    assert(Array.isArray(payload.evolucaoMesAMes), 'evolucao mes a mes');
    assertSortedByKey(payload.evolucaoMesAMes, 'month', 'evolucaoMesAMes');
    assert(Array.isArray(payload.comparativoMensalTrimestral?.series), 'comparativoMensalTrimestral.series ausente');
    assertSortedByKey(payload.comparativoMensalTrimestral.series, 'period', 'comparativoMensalTrimestral.series');
    assertPercent(payload.comparativoMensalTrimestral.variacaoPercentualVolume, 'comparativoMensalTrimestral.variacaoPercentualVolume');
    assertPercent(payload.comparativoYoY?.variacaoPercentualVolume, 'YoY volume');
    assertPercent(payload.comparativoYoY?.variacaoPercentualReceita, 'YoY receita');
    assertPercent(payload.taxaConversao?.conversionPercent, 'taxaConversao');
    assert(payload.taxaConversao.converted <= payload.taxaConversao.total, 'conversao inconsistente');
    assert(Array.isArray(payload.novosClientesAdquiridosPeriodo?.customers), 'novos clientes ausente');
    assert(payload.novosClientesAdquiridosPeriodo.count ===
        payload.novosClientesAdquiridosPeriodo.customers.length, 'count de novos clientes inconsistente');
    assert(Array.isArray(payload.crossSelling?.topPairs), 'crossSelling ausente');
    assert(Array.isArray(payload.evolucaoBaseClientesAtivos), 'base ativa ausente');
    assert(payload.metas?.status, 'bloco de metas ausente');
    assert(Array.isArray(payload.observacoesFonteDados), 'observacoes ausentes');
}
async function main() {
    loadDotEnv();
    const port = process.env.PORT || '22211';
    const baseUrl = process.env.API_BASE_URL || process.env.APP_URL || `http://localhost:${port}`;
    const email = process.env.DASHBOARD_TEST_EMAIL ||
        process.env.SEED_USER_EMAIL ||
        'codehs07@gmail.com';
    const password = process.env.DASHBOARD_TEST_PASSWORD ||
        process.env.SEED_USER_PASSWORD ||
        'Admin@123456!';
    const endDate = process.env.DASHBOARD_TEST_END_DATE || '2026-12-31';
    const startDate = process.env.DASHBOARD_TEST_START_DATE || '2025-01-01';
    console.log(`API: ${baseUrl}`);
    console.log(`Periodo: ${startDate} -> ${endDate}`);
    const login = await requestJson('/auth/login', {
        baseUrl,
        method: 'POST',
        body: { email, password },
    });
    const token = login.serviceToken;
    assert(typeof token === 'string' && token.length > 20, 'token ausente');
    console.log('OK login');
    for (const groupBy of ['monthly', 'quarterly']) {
        const dashboard = await requestJson(`/negotiations/crm-dashboard?startDate=${startDate}&endDate=${endDate}&groupBy=${groupBy}`, { baseUrl, token });
        validateCrmDashboard(dashboard, groupBy);
        console.log(`OK dashboard CRM ${groupBy}`);
    }
    const metrics = await requestJson('/tasks/commercial-metrics/refresh', {
        baseUrl,
        token,
        method: 'POST',
    });
    assertFiniteNumber(metrics.data?.updatedCustomers, 'updatedCustomers');
    assertFiniteNumber(metrics.data?.eligibleNegotiations, 'eligibleNegotiations');
    console.log('OK refresh metricas comerciais');
    const tasks = await requestJson('/tasks?page=1&limit=10', { baseUrl, token });
    assert(Array.isArray(tasks.data), 'tasks.data deve ser array');
    assertFiniteNumber(tasks.meta?.total, 'tasks.meta.total');
    console.log('OK listagem de tarefas CRM');
    if (process.env.DASHBOARD_TEST_RUN_ALERTS === 'true') {
        await requestJson('/tasks/commercial-alerts/run', {
            baseUrl,
            token,
            method: 'POST',
        });
        console.log('OK alertas comerciais');
    }
    else {
        console.log('SKIP alertas comerciais (defina DASHBOARD_TEST_RUN_ALERTS=true)');
    }
    console.log('Smoke dashboard comercial/CRM finalizado com sucesso.');
}
main().catch((error) => {
    console.error(error?.message ?? error);
    process.exitCode = 1;
});
//# sourceMappingURL=smoke-crm-dashboard.js.map