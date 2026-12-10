import { useMemo, useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

import AlertOutlined from '@ant-design/icons/AlertOutlined';
import BarChartOutlined from '@ant-design/icons/BarChartOutlined';
import CalendarOutlined from '@ant-design/icons/CalendarOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import DollarOutlined from '@ant-design/icons/DollarOutlined';
import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import RiseOutlined from '@ant-design/icons/RiseOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';
import TrophyOutlined from '@ant-design/icons/TrophyOutlined';

import { ChurnDashboardResponse, ChurnIndicator, ChurnStatusFilter, getChurnDashboard, runChurnBatch } from 'api/churn';
import { CrmDashboardGroupBy, getCrmDashboard } from 'api/negotiations';
import { openSnackbar } from 'api/snackbar';
import { useRealtime } from 'hooks/useRealtime';
import type { ChurnBatchFailedEvent, ChurnBatchFinishedEvent } from 'types/realtimeEvents';

const PAGE_SIZE = 50;

const metricLabels: Record<string, string> = {
  volume_vendido: 'Volume vendido',
  faturamento_liquido: 'Faturamento líquido',
  margem_contribuicao: 'Margem de contribuição',
  novos_clientes: 'Novos clientes',
  crescimento_regional: 'Crescimento regional',
  margem_produto: 'Margem por produto',
  inadimplencia_maxima: 'Inadimplência máxima',
  nps: 'NPS'
};

function currency(value?: number | null) {
  return (value ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function number(value?: number | null, suffix = '') {
  return `${(value ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}${suffix}`;
}

function dateLabel(value?: string) {
  if (!value) return '-';
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('pt-BR');
}

function monthLabel(value: string) {
  const normalized = value.length === 7 ? `${value}-01` : value;
  const date = new Date(`${normalized.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
}

function periodLabel(value: string) {
  if (/^\d{4}-Q[1-4]$/.test(value)) {
    const [year, quarter] = value.split('-');
    return `${quarter}/${year.slice(2)}`;
  }

  return monthLabel(value);
}

function unknownList<T = any>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function formatDisplayText(value?: string | number | null) {
  if (value == null) return '-';

  return String(value)
    .replace(/\bAtencao\b/g, 'Atenção')
    .replace(/\batencao\b/g, 'atenção')
    .replace(/\bCritico\b/g, 'Crítico')
    .replace(/\bcritico\b/g, 'crítico')
    .replace(/\bRegiao\b/g, 'Região')
    .replace(/\bregiao\b/g, 'região')
    .replace(/\bRegioes\b/g, 'Regiões')
    .replace(/\bregioes\b/g, 'regiões');
}

function formatSourceNote(value?: string | number | null) {
  const text = formatDisplayText(value);
  const normalized = text.toLowerCase();

  if (normalized.includes('quantityliters20c') || normalized.includes('volume considera')) {
    return 'Volume vendido calculado a partir da quantidade informada na negociação.';
  }

  if (
    normalized.includes('netrevenue') ||
    normalized.includes('revenue') ||
    normalized.includes('totalvalue') ||
    normalized.includes('unitprice')
  ) {
    return 'Receita calculada pelos valores financeiros da negociação; quando necessário, usa preço unitário multiplicado pelo volume.';
  }

  if (normalized.includes('margem de contribuição') || normalized.includes('custo do payload') || normalized.includes('custo cadastrado')) {
    return 'Margem de contribuição calculada com o custo informado na negociação; quando necessário, usa o custo cadastrado do produto.';
  }

  if (normalized.includes('endereço de entrega') || normalized.includes('endereco de entrega') || normalized.includes('endereço principal')) {
    return 'Região definida pelo endereço de entrega; quando ele não existe, usa o endereço principal do cliente.';
  }

  if (normalized.includes('yoy') || normalized.includes('ano anterior')) {
    return 'Comparativo anual feito contra o mesmo intervalo de datas do ano anterior.';
  }

  return text;
}

function itemLabel(value: unknown) {
  if (value == null) return '-';
  if (typeof value === 'string' || typeof value === 'number') return formatDisplayText(value);
  if (typeof value === 'object') {
    const record = value as Record<string, any>;
    return formatDisplayText(
      record.label ?? record.name ?? record.customerName ?? record.productName ?? record.region ?? record.title ?? record.message ?? record.description
    );
  }
  return '-';
}

const MOCK_CHURN_DATA: ChurnDashboardResponse = {
  summary: { total: 186, risco: 12, atencao: 31, estabilidade: 127, semDadosSuficientes: 16 },
  pagination: { page: 1, limit: 50, total: 186, totalPages: 4 },
  data: [
    {
      customerId: 'CLI-001',
      customerName: 'Transportes Valério Ltda',
      status: 'risco',
      statusLabel: 'Risco',
      score: 18,
      indicators: {
        volume: { metric: -42, state: 'crítico', stateLabel: 'Crítico' },
        frequency: { metric: -58, state: 'crítico', stateLabel: 'Crítico' },
        interval: { metric: 34, state: 'atenção', stateLabel: 'Atenção' },
        mix: { metric: -20, state: 'atenção', stateLabel: 'Atenção' }
      },
      calculatedAt: '2026-05-12T10:00:00Z',
      ruleVersion: 3,
      updatedAt: '2026-05-12T10:00:00Z'
    },
    {
      customerId: 'CLI-002',
      customerName: 'Distribuidora Norte Combustíveis',
      status: 'risco',
      statusLabel: 'Risco',
      score: 22,
      indicators: {
        volume: { metric: -35, state: 'crítico', stateLabel: 'Crítico' },
        frequency: { metric: -40, state: 'crítico', stateLabel: 'Crítico' },
        interval: { metric: 28, state: 'atenção', stateLabel: 'Atenção' },
        mix: { metric: -15, state: 'atenção', stateLabel: 'Atenção' }
      },
      calculatedAt: '2026-05-12T10:00:00Z',
      ruleVersion: 3,
      updatedAt: '2026-05-12T10:00:00Z'
    },
    {
      customerId: 'CLI-003',
      customerName: 'Posto Central do Cerrado',
      status: 'atenção',
      statusLabel: 'Atenção',
      score: 48,
      indicators: {
        volume: { metric: -18, state: 'atenção', stateLabel: 'Atenção' },
        frequency: { metric: -12, state: 'atenção', stateLabel: 'Atenção' },
        interval: { metric: 10, state: 'ok', stateLabel: 'Ok' },
        mix: { metric: 5, state: 'ok', stateLabel: 'Ok' }
      },
      calculatedAt: '2026-05-12T10:00:00Z',
      ruleVersion: 3,
      updatedAt: '2026-05-12T10:00:00Z'
    },
    {
      customerId: 'CLI-004',
      customerName: 'Agropecuária São João',
      status: 'atenção',
      statusLabel: 'Atenção',
      score: 51,
      indicators: {
        volume: { metric: -10, state: 'atenção', stateLabel: 'Atenção' },
        frequency: { metric: -8, state: 'ok', stateLabel: 'Ok' },
        interval: { metric: 5, state: 'ok', stateLabel: 'Ok' },
        mix: { metric: -14, state: 'atenção', stateLabel: 'Atenção' }
      },
      calculatedAt: '2026-05-12T10:00:00Z',
      ruleVersion: 3,
      updatedAt: '2026-05-12T10:00:00Z'
    },
    {
      customerId: 'CLI-005',
      customerName: 'Construtora Horizonte SA',
      status: 'estabilidade',
      statusLabel: 'Estabilidade',
      score: 74,
      indicators: {
        volume: { metric: 8, state: 'ok', stateLabel: 'Ok' },
        frequency: { metric: 3, state: 'ok', stateLabel: 'Ok' },
        interval: { metric: -2, state: 'ok', stateLabel: 'Ok' },
        mix: { metric: 12, state: 'ok', stateLabel: 'Ok' }
      },
      calculatedAt: '2026-05-12T10:00:00Z',
      ruleVersion: 3,
      updatedAt: '2026-05-12T10:00:00Z'
    },
    {
      customerId: 'CLI-006',
      customerName: 'Mineração Planalto Eireli',
      status: 'estabilidade',
      statusLabel: 'Estabilidade',
      score: 81,
      indicators: {
        volume: { metric: 15, state: 'ok', stateLabel: 'Ok' },
        frequency: { metric: 9, state: 'ok', stateLabel: 'Ok' },
        interval: { metric: -1, state: 'ok', stateLabel: 'Ok' },
        mix: { metric: 6, state: 'ok', stateLabel: 'Ok' }
      },
      calculatedAt: '2026-05-12T10:00:00Z',
      ruleVersion: 3,
      updatedAt: '2026-05-12T10:00:00Z'
    },
    {
      customerId: 'CLI-007',
      customerName: 'Fazenda Boa Vista Agronegócio',
      status: 'estabilidade',
      statusLabel: 'Estabilidade',
      score: 69,
      indicators: {
        volume: { metric: 4, state: 'ok', stateLabel: 'Ok' },
        frequency: { metric: -5, state: 'ok', stateLabel: 'Ok' },
        interval: { metric: 7, state: 'ok', stateLabel: 'Ok' },
        mix: { metric: -3, state: 'ok', stateLabel: 'Ok' }
      },
      calculatedAt: '2026-05-11T10:00:00Z',
      ruleVersion: 3,
      updatedAt: '2026-05-11T10:00:00Z'
    },
    {
      customerId: 'CLI-008',
      customerName: 'Frota Express Logística',
      status: 'sem dados suficientes',
      statusLabel: 'Sem dados suficientes',
      score: null,
      indicators: {
        volume: { metric: null, state: 'neutro', stateLabel: 'Sem dados' },
        frequency: { metric: null, state: 'neutro', stateLabel: 'Sem dados' },
        interval: { metric: null, state: 'neutro', stateLabel: 'Sem dados' },
        mix: { metric: null, state: 'neutro', stateLabel: 'Sem dados' }
      },
      calculatedAt: '2026-05-10T10:00:00Z',
      ruleVersion: 3,
      updatedAt: '2026-05-10T10:00:00Z'
    }
  ]
};

const CHURN_STATUS_OPTIONS: Array<{ label: string; value?: ChurnStatusFilter }> = [
  { label: 'Todos' },
  { label: 'Risco', value: 'risco' },
  { label: 'Atenção', value: 'atencao' },
  { label: 'Estabilidade', value: 'estabilidade' },
  { label: 'Sem dados', value: 'sem_dados_suficientes' }
];

function normalizeStatus(value?: string | null) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatStatus(value?: string | null) {
  const normalized = normalizeStatus(value);
  const labels: Record<string, string> = {
    risco: 'Risco',
    atencao: 'Atenção',
    estabilidade: 'Estabilidade',
    sem_dados_suficientes: 'Sem dados suficientes'
  };

  return labels[normalized] ?? formatDisplayText(value);
}

function statusColor(value?: string | null): 'error' | 'warning' | 'success' | 'default' {
  const normalized = normalizeStatus(value);
  if (normalized === 'risco') return 'error';
  if (normalized === 'atencao') return 'warning';
  if (normalized === 'estabilidade') return 'success';
  return 'default';
}

function indicatorState(indicator: ChurnIndicator | undefined) {
  const label = indicator?.stateLabel ?? indicator?.state;
  const normalized = normalizeStatus(label);
  const labels: Record<string, string> = {
    critico: 'Crítico',
    atencao: 'Atenção',
    ok: 'Ok',
    neutro: 'Sem dados',
    sem_dados: 'Sem dados'
  };

  return labels[normalized] ?? formatDisplayText(label);
}

export default function CommercialDashboardPage() {
  const theme = useTheme();
  const corPrincipal = theme.palette.primary.main;
  const today = new Date().toISOString().slice(0, 10);
  const yearStart = `${new Date().getFullYear()}-01-01`;

  const [startDate, setStartDate] = useState(yearStart);
  const [endDate, setEndDate] = useState(today);
  const [groupBy, setGroupBy] = useState<CrmDashboardGroupBy>('monthly');
  const [churnStatus, setChurnStatus] = useState<ChurnStatusFilter | undefined>();
  const [churnPage, setChurnPage] = useState(1);
  const [isRunningChurn, setIsRunningChurn] = useState(false);

  const crmDashboardQueryKey = useMemo(() => ['crm-dashboard', startDate, endDate, groupBy] as const, [startDate, endDate, groupBy]);

  const churnQueryKey = useMemo(
    () => ['churn-dashboard', churnStatus ?? 'todos', churnPage, PAGE_SIZE] as const,
    [churnStatus, churnPage]
  );

  const {
    data: dashboard,
    isLoading: isLoadingDashboard,
    error: dashboardError
  } = useSWR(crmDashboardQueryKey, () => getCrmDashboard({ startDate, endDate, groupBy }));

  const {
    data: churnData,
    isLoading: isLoadingChurn,
    error: churnError,
    mutate: mutateChurn
  } = useSWR(churnQueryKey, () => getChurnDashboard({ status: churnStatus, page: churnPage, limit: PAGE_SIZE }));

  const paperSx = {
    p: 2,
    borderRadius: 2,
    background: theme.palette.mode === 'dark' ? 'rgba(50, 50, 55, 0.85)' : 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(12px)',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: theme.palette.mode === 'dark' ? '0 2px 12px rgba(0,0,0,0.4)' : '0 2px 12px rgba(0,0,0,0.08)'
  };

  const effectiveChurnData = churnData ?? (isLoadingChurn ? undefined : MOCK_CHURN_DATA);
  const metas = dashboard?.metas;
  const plannedVsDone = metas?.comparacaoPlanejadoVsRealizado ?? [];
  const gaps = useMemo(() => unknownList(metas?.identificacaoGaps), [metas]);
  const critical = useMemo(() => unknownList(metas?.pontosCriticosBaixoDesempenho), [metas]);
  const sourceNotes = useMemo(
    () => unknownList<string>((dashboard as any)?.observacoesFonteDados ?? (dashboard as any)?.observacoes ?? (dashboard as any)?.sourceNotes),
    [dashboard]
  );
  const seasonalRows = useMemo(() => unknownList<any>((dashboard as any)?.sazonalidade), [dashboard]);
  const topCustomers = useMemo(
    () => unknownList<any>((dashboard as any)?.clientes?.top10Clientes ?? (dashboard as any)?.top10Clientes),
    [dashboard]
  );
  const crossSellingPairs = useMemo(
    () => unknownList<any>((dashboard as any)?.crossSelling?.paresProdutos ?? (dashboard as any)?.paresProdutosCompradosPelosMesmosClientes),
    [dashboard]
  );
  const regionsByRevenue = dashboard?.receitaPorRegiao ?? [];
  const regionsByVolume = dashboard?.regioesMaisRelevantes?.porVolume ?? [];
  const regionsByProfitability = dashboard?.regioesMaisRelevantes?.porRentabilidade ?? [];
  const periodSeries = useMemo(() => {
    const comparisonSeries = unknownList<any>(dashboard?.comparativoMensalTrimestral?.series);

    if (comparisonSeries.length > 0) {
      return comparisonSeries.map((row) => ({
        period: String(row.period ?? row.month ?? row.label ?? ''),
        soldVolume: Number(row.soldVolume ?? row.volume ?? row.litros ?? 0),
        netRevenue: Number(row.netRevenue ?? row.revenue ?? row.receita ?? 0)
      }));
    }

    return (dashboard?.evolucaoMesAMes ?? []).map((row) => ({
      period: row.month,
      soldVolume: row.soldVolume,
      netRevenue: row.netRevenue
    }));
  }, [dashboard]);

  const churnSummaryCards = [
    { title: 'Clientes em risco', value: effectiveChurnData?.summary?.risco ?? 0, icon: <AlertOutlined />, color: theme.palette.error.main },
    { title: 'Em atenção', value: effectiveChurnData?.summary?.atencao ?? 0, icon: <ClockCircleOutlined />, color: theme.palette.warning.main },
    { title: 'Estáveis', value: effectiveChurnData?.summary?.estabilidade ?? 0, icon: <CheckCircleOutlined />, color: theme.palette.success.main },
    { title: 'Sem dados', value: effectiveChurnData?.summary?.semDadosSuficientes ?? 0, icon: <TeamOutlined />, color: corPrincipal }
  ];

  const churnRows = effectiveChurnData?.data ?? [];
  const churnPagination = effectiveChurnData?.pagination;
  const currentChurnPage = churnPagination?.page ?? churnPage;
  const totalChurnPages = churnPagination?.totalPages ?? 1;
  const churnIndicatorHeaders = {
    volume: 'Volume comprado',
    frequency: 'Frequência de compras',
    interval: 'Intervalo entre compras',
    mix: 'Diversidade de produtos comprados'
  };

  const dashboardKpis = [
    {
      label: 'Volume vendido',
      value: `${number(dashboard?.indicadores?.volumeTotalVendas?.litros)} L`,
      detail: `${currency(dashboard?.indicadores?.volumeTotalVendas?.reais)} em vendas`,
      icon: FundProjectionScreenOutlined
    },
    {
      label: 'Receita líquida',
      value: currency(dashboard?.indicadores?.receitaLiquidaTotal),
      detail: 'Total no período',
      icon: DollarOutlined
    },
    {
      label: 'Margem média',
      value: number(dashboard?.indicadores?.margemContribuicaoMediaPercent, '%'),
      detail: 'Contribuição média',
      icon: RiseOutlined
    },
    {
      label: 'Clientes ativos',
      value: number(dashboard?.indicadores?.clientesAtivosNoPeriodo),
      detail: `Ticket médio ${currency(dashboard?.indicadores?.ticketMedioPorCliente)}`,
      icon: TeamOutlined
    }
  ];

  const handleChurnStatusChange = (_: unknown, value: ChurnStatusFilter | 'todos' | null) => {
    if (value === null) return;
    setChurnStatus(value === 'todos' ? undefined : value);
    setChurnPage(1);
  };

  useRealtime('churn:batch-finished', (raw) => {
    const data = raw as ChurnBatchFinishedEvent;
    setIsRunningChurn(false);
    void mutateChurn();
    void globalMutate((key) => Array.isArray(key) && key[0] === 'customers-360');
    void globalMutate((key) => Array.isArray(key) && key[0] === 'customer-profile-360');
    openSnackbar({
      open: true,
      message: `Classificação em lote concluída: ${data.processed ?? 0} cliente(s) processado(s).`,
      variant: 'alert',
      alert: { color: 'success' }
    } as any);
  });

  useRealtime('churn:batch-failed', (raw) => {
    const data = raw as ChurnBatchFailedEvent;
    setIsRunningChurn(false);
    openSnackbar({
      open: true,
      message: `Falha no batch de churn: ${data.error}`,
      variant: 'alert',
      alert: { color: 'error' }
    } as any);
  });

  const handleRunChurn = async () => {
    try {
      setIsRunningChurn(true);
      await runChurnBatch();
      openSnackbar({
        open: true,
        message: 'Processamento em lote iniciado. Você será notificado ao concluir.',
        variant: 'alert',
        alert: { color: 'info' }
      } as any);
    } catch (err: any) {
      setIsRunningChurn(false);
      openSnackbar({
        open: true,
        message: err?.response?.data?.message || 'Falha ao reprocessar churn.',
        variant: 'alert',
        alert: { color: 'error' }
      } as any);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" fontWeight={600} color="text.primary">
            Dashboard Comercial
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            CRM consolidado de {dateLabel(dashboard?.period?.startDate || startDate)} a {dateLabel(dashboard?.period?.endDate || endDate)}.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center" color="text.secondary">
          <CalendarOutlined />
          <Typography variant="body2">{dashboard?.period?.groupBy === 'quarterly' ? 'Trimestral' : 'Mensal'}</Typography>
        </Stack>
      </Box>

      <Paper elevation={0} sx={{ ...paperSx, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'flex-end' }}>
          <TextField
            label="Início"
            type="date"
            size="small"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Fim"
            type="date"
            size="small"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <ToggleButtonGroup value={groupBy} exclusive size="small" onChange={(_, value) => value && setGroupBy(value)}>
            <ToggleButton value="monthly">Mensal</ToggleButton>
            <ToggleButton value="quarterly">Trimestral</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        {isLoadingDashboard && <LinearProgress sx={{ mt: 2 }} />}
        {dashboardError && (
          <Typography variant="body2" color="error" sx={{ mt: 2 }}>
            Erro ao carregar o dashboard CRM.
          </Typography>
        )}
      </Paper>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {dashboardKpis.map(({ label, value, detail, icon: Icon }) => (
          <Grid key={label} size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper elevation={0} sx={{ ...paperSx, minHeight: 120, display: 'flex', alignItems: 'flex-start', gap: 2 }}>
              <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: `${corPrincipal}25`, color: corPrincipal, flexShrink: 0 }}>
                <Icon style={{ fontSize: 26 }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} letterSpacing={0.8}>
                  {label.toUpperCase()}
                </Typography>
                <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mt: 0.5 }}>
                  {value}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                  {detail}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper elevation={0} sx={{ ...paperSx, height: 360 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <BarChartOutlined style={{ color: corPrincipal, fontSize: 22 }} />
              <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                Evolução {groupBy === 'quarterly' ? 'trimestral' : 'mensal'}
              </Typography>
            </Box>
            <ResponsiveContainer width="100%" height={285}>
              <AreaChart data={periodSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                <XAxis dataKey="period" tickFormatter={periodLabel} stroke={theme.palette.text.secondary} fontSize={12} />
                <YAxis stroke={theme.palette.text.secondary} fontSize={12} />
                <Tooltip
                  labelFormatter={(label) => periodLabel(String(label))}
                  formatter={(value: unknown, name) => {
                    const numericValue = typeof value === 'number' ? value : Number(value) || 0;
                    return [
                      name === 'soldVolume' ? `${number(numericValue)} L` : currency(numericValue),
                      name === 'soldVolume' ? 'Volume' : 'Receita'
                    ];
                  }}
                />
                <Area type="monotone" dataKey="netRevenue" name="Receita" stroke={corPrincipal} fill={`${corPrincipal}33`} />
                <Area
                  type="monotone"
                  dataKey="soldVolume"
                  name="Volume"
                  stroke={theme.palette.success.main}
                  fill={`${theme.palette.success.main}22`}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper elevation={0} sx={{ ...paperSx, height: 360 }}>
            <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 2 }}>
              Receita por região
            </Typography>
            <ResponsiveContainer width="100%" height={285}>
              <BarChart data={regionsByRevenue} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                <XAxis type="number" hide />
                <YAxis dataKey="region" type="category" width={96} stroke={theme.palette.text.secondary} fontSize={12} />
                <Tooltip formatter={(value: unknown) => currency(typeof value === 'number' ? value : Number(value) || 0)} />
                <Bar dataKey="netRevenue" name="Receita" fill={corPrincipal} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper elevation={0} sx={{ ...paperSx }}>
            <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 2 }}>
              Regiões por receita
            </Typography>
            <TableContainer sx={{ maxHeight: 360 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Região</TableCell>
                    <TableCell align="right">Receita</TableCell>
                    <TableCell align="right">Volume</TableCell>
                    <TableCell align="right">Margem</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {regionsByRevenue.map((row) => (
                    <TableRow key={row.region} hover>
                      <TableCell>{row.region}</TableCell>
                      <TableCell align="right">{currency(row.netRevenue)}</TableCell>
                      <TableCell align="right">{number(row.soldVolume)} L</TableCell>
                      <TableCell align="right">{number(row.contributionMarginPercent, '%')}</TableCell>
                    </TableRow>
                  ))}
                  {!isLoadingDashboard && regionsByRevenue.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                          Nenhuma região no período.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6, lg: 12 }}>
              <Paper elevation={0} sx={{ ...paperSx }}>
                <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Top regiões por volume
                </Typography>
                <Stack spacing={1}>
                  {regionsByVolume.map((row) => (
                    <Box key={row.region} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                      <Typography variant="body2" color="text.primary">
                        {row.region}
                      </Typography>
                      <Typography variant="body2" fontWeight={700} color={corPrincipal}>
                        {number(row.soldVolume)} L
                      </Typography>
                    </Box>
                  ))}
                  {!isLoadingDashboard && regionsByVolume.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      Sem ranking por volume para o período.
                    </Typography>
                  )}
                </Stack>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, md: 6, lg: 12 }}>
              <Paper elevation={0} sx={{ ...paperSx }}>
                <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Top regiões por rentabilidade
                </Typography>
                <Stack spacing={1}>
                  {regionsByProfitability.map((row) => (
                    <Box key={row.region} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                      <Typography variant="body2" color="text.primary">
                        {row.region}
                      </Typography>
                      <Typography variant="body2" fontWeight={700} color={corPrincipal}>
                        {number(row.contributionMarginPercent, '%')}
                      </Typography>
                    </Box>
                  ))}
                  {!isLoadingDashboard && regionsByProfitability.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      Sem ranking por rentabilidade para o período.
                    </Typography>
                  )}
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper elevation={0} sx={{ ...paperSx }}>
            <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 2 }}>
              Receita líquida por produto
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Produto</TableCell>
                    <TableCell align="right">Receita</TableCell>
                    <TableCell align="right">Volume</TableCell>
                    <TableCell align="right">Margem</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(dashboard?.receitaLiquidaPorProduto ?? []).map((row) => (
                    <TableRow key={row.productId} hover>
                      <TableCell>{row.productName}</TableCell>
                      <TableCell align="right">{currency(row.revenue)}</TableCell>
                      <TableCell align="right">{number(row.soldVolume)} L</TableCell>
                      <TableCell align="right">{number(row.avgMarginPercent, '%')}</TableCell>
                    </TableRow>
                  ))}
                  {!isLoadingDashboard && (dashboard?.receitaLiquidaPorProduto ?? []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                          Nenhum produto no período.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper elevation={0} sx={{ ...paperSx }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 2, flexWrap: 'wrap' }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <TrophyOutlined style={{ color: corPrincipal }} />
                <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                  Planejado vs realizado
                </Typography>
              </Stack>
              {metas?.status && <Chip size="small" label={metas.status.replace(/_/g, ' ')} />}
            </Box>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Meta</TableCell>
                    <TableCell align="right">Alvo</TableCell>
                    <TableCell align="right">Realizado</TableCell>
                    <TableCell align="right">Atingimento</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {plannedVsDone.map((goal) => (
                    <TableRow key={goal.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {formatDisplayText(goal.name)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {metricLabels[goal.metricKey] ?? goal.metricKey}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{number(goal.targetValue)}</TableCell>
                      <TableCell align="right">{number(goal.achievedValue)}</TableCell>
                      <TableCell align="right">
                        <Chip
                          size="small"
                          color={goal.isAboveGoal ? 'success' : 'warning'}
                          label={goal.attainmentPercent == null ? '-' : number(goal.attainmentPercent, '%')}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {!isLoadingDashboard && plannedVsDone.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                          {metas?.message ? formatDisplayText(metas.message) : 'Nenhuma meta retornada para o período.'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            {(gaps.length > 0 || critical.length > 0) && (
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {gaps.length > 0 && <Chip color="warning" label={`${gaps.length} gap(s) identificado(s)`} />}
                {critical.length > 0 && <Chip color="error" label={`${critical.length} ponto(s) crítico(s)`} />}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {(topCustomers.length > 0 || crossSellingPairs.length > 0 || seasonalRows.length > 0 || sourceNotes.length > 0) && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {topCustomers.length > 0 && (
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper elevation={0} sx={{ ...paperSx }}>
                <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Top clientes
                </Typography>
                <Stack spacing={1}>
                  {topCustomers.slice(0, 10).map((item, index) => (
                    <Box key={`${itemLabel(item)}-${index}`} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                      <Typography variant="body2" color="text.primary">
                        {itemLabel(item)}
                      </Typography>
                      <Typography variant="body2" fontWeight={700} color={corPrincipal}>
                        {currency(item?.netRevenue ?? item?.revenue ?? item?.value)}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          )}

          {crossSellingPairs.length > 0 && (
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper elevation={0} sx={{ ...paperSx }}>
                <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Cross-selling
                </Typography>
                <Stack spacing={1}>
                  {crossSellingPairs.slice(0, 8).map((item, index) => (
                    <Box key={`${itemLabel(item)}-${index}`} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                      <Typography variant="body2" color="text.primary">
                        {item?.productA && item?.productB ? `${formatDisplayText(item.productA)} + ${formatDisplayText(item.productB)}` : itemLabel(item)}
                      </Typography>
                      <Typography variant="body2" fontWeight={700} color={corPrincipal}>
                        {number(item?.customers ?? item?.count ?? item?.quantity)}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          )}

          {seasonalRows.length > 0 && (
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper elevation={0} sx={{ ...paperSx }}>
                <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                  Sazonalidade
                </Typography>
                <Stack spacing={1}>
                  {seasonalRows.slice(0, 8).map((item, index) => (
                    <Box key={`${itemLabel(item)}-${index}`} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                      <Typography variant="body2" color="text.primary">
                        {itemLabel(item)}
                      </Typography>
                      <Typography variant="body2" fontWeight={700} color={corPrincipal}>
                        {number(item?.soldVolume ?? item?.volume ?? item?.value)}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          )}

          {sourceNotes.length > 0 && (
            <Grid size={{ xs: 12 }}>
              <Paper elevation={0} sx={{ ...paperSx }}>
                <Typography variant="subtitle1" fontWeight={600} color="text.primary" sx={{ mb: 1 }}>
                  Observações de fonte
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                  {sourceNotes.map((note, index) => (
                    <Typography key={`${note}-${index}`} component="li" variant="body2" color="text.secondary">
                      {formatSourceNote(note)}
                    </Typography>
                  ))}
                </Box>
              </Paper>
            </Grid>
          )}
        </Grid>
      )}

      <Paper elevation={0} sx={{ ...paperSx, mt: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={600} color="text.primary">
              Churn de Clientes
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Risco por cliente e indicadores de comportamento.
            </Typography>
          </Box>
          <Button variant="contained" startIcon={<ReloadOutlined />} onClick={handleRunChurn} disabled={isRunningChurn}>
            {isRunningChurn ? 'Reprocessando...' : 'Reprocessar churn'}
          </Button>
        </Stack>

        <Grid container spacing={2} sx={{ mb: 2 }}>
          {churnSummaryCards.map((card) => (
            <Grid key={card.title} size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper elevation={0} sx={{ p: 1.5, minHeight: 104, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <Box sx={{ p: 1, borderRadius: 1.5, color: card.color, bgcolor: `${card.color}1F`, fontSize: 22, display: 'flex' }}>
                    {card.icon}
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      {card.title}
                    </Typography>
                    <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                      {card.value.toLocaleString('pt-BR')}
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 2 }}
        >
          <ToggleButtonGroup value={churnStatus ?? 'todos'} exclusive size="small" onChange={handleChurnStatusChange}>
            {CHURN_STATUS_OPTIONS.map((option) => (
              <ToggleButton key={option.value ?? 'todos'} value={option.value ?? 'todos'}>
                {option.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Typography variant="body2" color="text.secondary">
            {churnPagination?.total?.toLocaleString('pt-BR') ?? 0} cliente(s)
          </Typography>
        </Stack>
        {(isLoadingChurn || isRunningChurn) && <LinearProgress sx={{ mb: 2 }} />}

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Cliente</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>{churnIndicatorHeaders.volume}</TableCell>
                <TableCell>{churnIndicatorHeaders.frequency}</TableCell>
                <TableCell>{churnIndicatorHeaders.interval}</TableCell>
                <TableCell>{churnIndicatorHeaders.mix}</TableCell>
                <TableCell>Calculado em</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {churnRows.map((item) => (
                <TableRow key={item.customerId} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {item.customerName ?? item.customerId}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip size="small" color={statusColor(item.status)} label={formatStatus(item.statusLabel ?? item.status)} />
                  </TableCell>
                  <TableCell>{indicatorState(item.indicators?.volume)}</TableCell>
                  <TableCell>{indicatorState(item.indicators?.frequency)}</TableCell>
                  <TableCell>{indicatorState(item.indicators?.interval)}</TableCell>
                  <TableCell>{indicatorState(item.indicators?.mix)}</TableCell>
                  <TableCell>{dateLabel(item.calculatedAt)}</TableCell>
                </TableRow>
              ))}

              {!isLoadingChurn && churnRows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                      Nenhum cliente encontrado para o filtro selecionado.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}

              {churnError && (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="error" sx={{ py: 3 }}>
                      Erro ao carregar churn de clientes.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={churnPagination?.total ?? 0}
          page={Math.max(currentChurnPage - 1, 0)}
          onPageChange={(_, nextPage) => setChurnPage(nextPage + 1)}
          rowsPerPage={churnPagination?.limit ?? PAGE_SIZE}
          onRowsPerPageChange={() => undefined}
          rowsPerPageOptions={[PAGE_SIZE]}
          labelRowsPerPage="Linhas por página"
          labelDisplayedRows={() => `Página ${currentChurnPage} de ${totalChurnPages}`}
          slotProps={{
            actions: {
              nextButton: { disabled: currentChurnPage >= totalChurnPages },
              previousButton: { disabled: currentChurnPage <= 1 }
            }
          }}
        />
      </Paper>
    </Box>
  );
}
