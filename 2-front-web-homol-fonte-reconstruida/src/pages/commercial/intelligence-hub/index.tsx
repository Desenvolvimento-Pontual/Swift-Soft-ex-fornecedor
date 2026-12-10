import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import useSWR from 'swr';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme, alpha } from '@mui/material/styles';

import AlertOutlined from '@ant-design/icons/AlertOutlined';
import ArrowDownOutlined from '@ant-design/icons/ArrowDownOutlined';
import ArrowUpOutlined from '@ant-design/icons/ArrowUpOutlined';
import BarChartOutlined from '@ant-design/icons/BarChartOutlined';
import CalendarOutlined from '@ant-design/icons/CalendarOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import DollarOutlined from '@ant-design/icons/DollarOutlined';
import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';
import ReloadOutlined from '@ant-design/icons/ReloadOutlined';
import RiseOutlined from '@ant-design/icons/RiseOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';
import WarningOutlined from '@ant-design/icons/WarningOutlined';

import {
  type CommercialIntelligenceChurnBucket,
  type CommercialIntelligenceOverview,
  getCommercialIntelligenceOverview
} from 'api/commercialIntelligence';

const PERIOD_OPTIONS = [
  { days: 7, label: 'Últimos 7 dias' },
  { days: 14, label: 'Últimos 14 dias' },
  { days: 30, label: 'Últimos 30 dias' },
  { days: 60, label: 'Últimos 60 dias' },
  { days: 90, label: 'Últimos 90 dias' },
  { days: 365, label: 'Últimos 365 dias' }
] as const;

const CHURN_STATUS_COLORS: Record<string, string> = {
  estabilidade: '#52c41a',
  atenção: '#faad14',
  atencao: '#faad14',
  risco: '#ff4d4f',
  'sem dados suficientes': '#8c8c8c',
  sem_dados_suficientes: '#8c8c8c'
};

function currency(value?: number | null) {
  return (value ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function liters(value?: number | null) {
  return `${(value ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} L`;
}

function integer(value?: number | null) {
  return (value ?? 0).toLocaleString('pt-BR');
}

function pct(value?: number | null) {
  if (value == null || Number.isNaN(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}

function formatStatusLabel(status: string) {
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bAtencao\b/gi, 'Atenção');
}

function churnBucketColor(status: string) {
  const key = status.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  return CHURN_STATUS_COLORS[status.toLowerCase()] ?? CHURN_STATUS_COLORS[key] ?? '#8c8c8c';
}

function formatMarketTime(iso?: string | null) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function DeltaChip({ value, invert = false }: { value?: number | null; invert?: boolean }) {
  if (value == null || Number.isNaN(value)) {
    return (
      <Typography variant="caption" color="text.secondary">
        —
      </Typography>
    );
  }

  const positive = value > 0;
  const negative = value < 0;
  const good = invert ? negative : positive;
  const color = value === 0 ? 'text.secondary' : good ? 'success.main' : 'error.main';

  return (
    <Stack direction="row" alignItems="center" spacing={0.25} sx={{ color }}>
      {positive ? <ArrowUpOutlined style={{ fontSize: 12 }} /> : negative ? <ArrowDownOutlined style={{ fontSize: 12 }} /> : null}
      <Typography variant="caption" fontWeight={600}>
        {pct(value)}
      </Typography>
    </Stack>
  );
}

function KpiCard({
  title,
  value,
  subtitle,
  delta,
  icon,
  color
}: {
  title: string;
  value: string;
  subtitle?: string;
  delta?: number | null;
  icon: React.ReactNode;
  color: string;
}) {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        height: '100%',
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        background:
          theme.palette.mode === 'dark' ? alpha(theme.palette.background.paper, 0.6) : theme.palette.background.paper
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          {title.toUpperCase()}
        </Typography>
        <Box sx={{ color, opacity: 0.85 }}>{icon}</Box>
      </Stack>
      <Typography variant="h5" fontWeight={700} sx={{ mt: 1, color }}>
        {value}
      </Typography>
      {subtitle ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {subtitle}
        </Typography>
      ) : null}
      <Box sx={{ mt: 1 }}>
        <DeltaChip value={delta} />
      </Box>
    </Paper>
  );
}

function ChurnBucketRow({ bucket }: { bucket: CommercialIntelligenceChurnBucket }) {
  const color = churnBucketColor(bucket.status);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
      <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
      <Typography variant="body2" sx={{ flex: 1, minWidth: 0 }}>
        {integer(bucket.count)} {formatStatusLabel(bucket.status)}
      </Typography>
      <Typography variant="body2" color="text.secondary" fontWeight={600}>
        {bucket.share.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
      </Typography>
    </Box>
  );
}

function SectionPaper({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        height: '100%',
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
        <Typography variant="subtitle1" fontWeight={600}>
          {title}
        </Typography>
        {action}
      </Stack>
      {children}
    </Paper>
  );
}

export default function CommercialIntelligenceHubPage() {
  const theme = useTheme();
  const [days, setDays] = useState(30);

  const queryKey = useMemo(() => ['commercial-intelligence-overview', days] as const, [days]);

  const {
    data: overview,
    error,
    isLoading,
    isValidating,
    mutate
  } = useSWR<CommercialIntelligenceOverview>(queryKey, () => getCommercialIntelligenceOverview({ days }), {
    revalidateOnFocus: true,
    keepPreviousData: true
  });

  const revenue = overview?.revenue;
  const periodLabel = PERIOD_OPTIONS.find((o) => o.days === days)?.label ?? `Últimos ${days} dias`;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={600}>
            Hub de Inteligência Comercial
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Visão consolidada de receita, churn, pipeline, follow-ups e mercado.
          </Typography>
          {overview?.computedAt ? (
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
              Atualizado em {formatMarketTime(overview.computedAt)}
            </Typography>
          ) : null}
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <Select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              displayEmpty
              renderValue={(v) => (
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <CalendarOutlined style={{ opacity: 0.6 }} />
                  <span>{PERIOD_OPTIONS.find((o) => o.days === v)?.label ?? `Últimos ${v} dias`}</span>
                </Stack>
              )}
            >
              {PERIOD_OPTIONS.map((opt) => (
                <MenuItem key={opt.days} value={opt.days}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            size="small"
            variant="outlined"
            startIcon={<ReloadOutlined />}
            onClick={() => mutate()}
            disabled={isValidating}
          >
            Atualizar
          </Button>
          <Button
            size="small"
            variant="text"
            component={RouterLink}
            to="/commercial/analytics"
            startIcon={<BarChartOutlined />}
          >
            Painel analítico
          </Button>
        </Stack>
      </Stack>

      {(isLoading || isValidating) && <LinearProgress sx={{ mb: 2 }} />}

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          Não foi possível carregar o hub comercial. Verifique sua conexão e permissão de leitura de clientes.
        </Alert>
      ) : null}

      {overview ? (
        <>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
            {periodLabel}
            {revenue?.since && revenue?.until
              ? ` · ${new Date(revenue.since).toLocaleDateString('pt-BR')} — ${new Date(revenue.until).toLocaleDateString('pt-BR')}`
              : ''}
          </Typography>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <KpiCard
                title="Receita"
                value={currency(revenue?.totalRevenueBrl)}
                delta={revenue?.deltas?.revenueBrlPct}
                icon={<DollarOutlined />}
                color={theme.palette.primary.main}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <KpiCard
                title="Volume"
                value={liters(revenue?.totalVolumeLiters)}
                delta={revenue?.deltas?.volumeLitersPct}
                icon={<RiseOutlined />}
                color="#1890ff"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <KpiCard
                title="Compras concluídas"
                value={integer(revenue?.concludedCount)}
                delta={revenue?.deltas?.concludedCountPct}
                icon={<CheckCircleOutlined />}
                color="#52c41a"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <KpiCard
                title="Ticket médio"
                value={currency(revenue?.averageTicketBrl)}
                subtitle="Por negociação concluída"
                icon={<FundProjectionScreenOutlined />}
                color="#722ed1"
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <SectionPaper
                title="Distribuição de churn"
                action={
                  <Button size="small" component={RouterLink} to="/commercial/analytics">
                    Ver detalhes
                  </Button>
                }
              >
                <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
                  {integer(overview.churn.total)} clientes
                </Typography>
                {overview.churn.buckets.map((bucket) => (
                  <ChurnBucketRow key={bucket.status} bucket={bucket} />
                ))}
                <Chip
                  size="small"
                  icon={<WarningOutlined />}
                  label={`${integer(overview.churn.actionableCount)} acionáveis (atenção + risco)`}
                  color="warning"
                  variant="outlined"
                  sx={{ mt: 1.5 }}
                />
              </SectionPaper>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <SectionPaper
                title="Pipeline aberto"
                action={
                  <Button size="small" component={RouterLink} to="/crm/negociacoes">
                    Negociações
                  </Button>
                }
              >
                <Typography variant="h4" fontWeight={700}>
                  {integer(overview.pipeline.openCount)}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  negociações em aberto
                </Typography>
                <Typography variant="h6" fontWeight={600} sx={{ mt: 2 }}>
                  {currency(overview.pipeline.estimatedRevenueBrl)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  receita estimada em pipeline
                </Typography>
                {overview.pipeline.staleCount > 0 ? (
                  <Alert severity="warning" icon={<ClockCircleOutlined />} sx={{ mt: 2 }}>
                    {integer(overview.pipeline.staleCount)} paradas há mais de 7 dias
                  </Alert>
                ) : (
                  <Typography variant="body2" color="success.main" sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CheckCircleOutlined /> Nenhuma negociação parada crítica
                  </Typography>
                )}
              </SectionPaper>
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, md: 5 }}>
              <SectionPaper title="Seus follow-ups">
                <Stack spacing={1.5}>
                  <Box>
                    <Typography variant="h5" fontWeight={700}>
                      {integer(overview.followUps.pendingForUser)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      pendentes para você
                    </Typography>
                  </Box>
                  {overview.followUps.overdueForUser > 0 ? (
                    <Alert severity="error" icon={<AlertOutlined />}>
                      {integer(overview.followUps.overdueForUser)} atrasadas
                    </Alert>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Nenhum follow-up atrasado
                    </Typography>
                  )}
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <TeamOutlined />
                    <Typography variant="body2" color="text.secondary">
                      {integer(overview.followUps.pendingGlobal)} pendentes no time
                    </Typography>
                  </Stack>
                </Stack>
              </SectionPaper>
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <SectionPaper title="Top oportunidades">
                {overview.topOpportunities.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Nenhuma oportunidade prioritária no momento.
                  </Typography>
                ) : (
                  <Stack spacing={1}>
                    {overview.topOpportunities.map((opp, index) => (
                      <Box
                        key={opp.customerId}
                        sx={{
                          p: 1.25,
                          borderRadius: 1.5,
                          border: `1px solid ${theme.palette.divider}`,
                          '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) }
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={600} noWrap>
                              {index + 1}.{' '}
                              <Typography
                                component={RouterLink}
                                to={`/crm/clientes/${opp.customerId}/360`}
                                variant="body2"
                                fontWeight={600}
                                color="primary"
                                sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                              >
                                {opp.customerName}
                              </Typography>
                            </Typography>
                            {opp.reasons.slice(0, 2).map((reason) => (
                              <Typography key={reason} variant="caption" color="text.secondary" display="block">
                                {reason}
                              </Typography>
                            ))}
                          </Box>
                          <Chip size="small" label={`Score ${opp.score}`} color="primary" variant="outlined" />
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                )}
              </SectionPaper>
            </Grid>
          </Grid>

          <SectionPaper title="Indicadores de mercado">
            {overview.market?.assets?.length ? (
              <Stack direction="row" flexWrap="wrap" gap={2} alignItems="center">
                {overview.market.assets.map((asset) => (
                  <Box key={asset.id}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      {asset.label}
                    </Typography>
                    <Typography variant="h6" fontWeight={700}>
                      {asset.lastText ?? (asset.price != null ? String(asset.price) : '—')}
                    </Typography>
                  </Box>
                ))}
                <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                  Atualizado {formatMarketTime(overview.market.scrapedAt)}
                </Typography>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Indicadores de mercado indisponíveis no momento.
              </Typography>
            )}
          </SectionPaper>
        </>
      ) : !isLoading && !error ? (
        <Alert severity="info">Nenhum dado retornado para o período selecionado.</Alert>
      ) : null}
    </Box>
  );
}
