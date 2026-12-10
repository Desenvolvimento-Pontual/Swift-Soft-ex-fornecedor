import { useMemo, useState } from 'react';
import useSWR from 'swr';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import { useTheme } from '@mui/material/styles';

import FundProjectionScreenOutlined from '@ant-design/icons/FundProjectionScreenOutlined';
import RiseOutlined from '@ant-design/icons/RiseOutlined';
import TeamOutlined from '@ant-design/icons/TeamOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';

import { getSellersDashboard, SellerRow, SellersDashboardPeriod, SellersDashboardRegion } from 'api/negotiations';

const REGIOES = ['Todas', 'Sudeste', 'Norte', 'Sul', 'Nordeste', 'Centro-Oeste'] as const;
type Regiao = SellersDashboardRegion | 'Todas';

const PERIODOS: Array<{ label: string; value: SellersDashboardPeriod }> = [
  { label: 'Dia', value: 'day' },
  { label: 'Semana', value: 'week' },
  { label: 'Mês', value: 'month' }
];

type TopFilter = 'margin' | 'volume' | 'customers';

function formatVolumeLitros(value?: number | null) {
  return `${Math.round(value ?? 0).toLocaleString('pt-BR')} L`;
}

function formatPercent(value?: number | null) {
  return `${(value ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function monthStartIso() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
}

function sellerName(seller?: SellerRow | null) {
  return seller?.sellerName || '—';
}

export default function VendedoresPage() {
  const theme = useTheme();
  const corPrincipal = theme.palette.primary.main;

  const [regiao, setRegiao] = useState<Regiao>('Todas');
  const [periodo, setPeriodo] = useState<SellersDashboardPeriod>('month');
  const [startDate, setStartDate] = useState(monthStartIso);
  const [endDate, setEndDate] = useState(todayIso);
  const [search, setSearch] = useState('');
  const [topFilters, setTopFilters] = useState<TopFilter[]>([]);

  const query = useMemo(
    () => ({
      startDate,
      endDate,
      period: periodo,
      region: regiao === 'Todas' ? undefined : regiao,
      search: search.trim() || undefined
    }),
    [endDate, periodo, regiao, search, startDate]
  );

  const { data, isLoading, error } = useSWR(['sellers-dashboard', query], () => getSellersDashboard(query));

  const paperSx = useMemo(
    () => ({
      p: 2,
      borderRadius: 2,
      background: theme.palette.mode === 'dark' ? 'rgba(50, 50, 55, 0.85)' : 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(12px)',
      border: `1px solid ${theme.palette.divider}`,
      boxShadow: theme.palette.mode === 'dark' ? '0 2px 12px rgba(0,0,0,0.4)' : '0 2px 12px rgba(0,0,0,0.08)'
    }),
    [theme.palette.divider, theme.palette.mode]
  );

  const rows = useMemo(() => {
    return [...(data?.data ?? [])].sort((a, b) => b.soldVolume - a.soldVolume);
  }, [data?.data]);

  const topByMargin = data?.summary?.topByMargin ?? null;
  const topByVolume = data?.summary?.topByVolume ?? null;
  const topByCustomers = data?.summary?.topByCustomers ?? null;

  const winners = useMemo(() => {
    return {
      margin: topByMargin?.sellerId ?? null,
      volume: topByVolume?.sellerId ?? null,
      customers: topByCustomers?.sellerId ?? null
    };
  }, [topByCustomers?.sellerId, topByMargin?.sellerId, topByVolume?.sellerId]);

  const displayRows = useMemo(() => {
    if (topFilters.length === 0) return rows;
    const active = new Set(topFilters);
    return rows.filter((row) => {
      const isTopMargin = winners.margin === row.sellerId;
      const isTopVolume = winners.volume === row.sellerId;
      const isTopCustomers = winners.customers === row.sellerId;
      return (active.has('margin') && isTopMargin) || (active.has('volume') && isTopVolume) || (active.has('customers') && isTopCustomers);
    });
  }, [rows, topFilters, winners.customers, winners.margin, winners.volume]);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={600} color="text.primary">
          Vendedores
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Performance individual com destaques por margem, volume e número de clientes.
        </Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ ...paperSx, height: '100%', minHeight: 120 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
              <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: `${theme.palette.success.main}20`, color: theme.palette.success.main, flexShrink: 0 }}>
                <RiseOutlined style={{ fontSize: 26 }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} letterSpacing={0.8}>
                  MAIOR MARGEM
                </Typography>
                <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mt: 0.5 }}>
                  {sellerName(topByMargin)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {topByMargin ? formatPercent(topByMargin.contributionMarginPercent) : 'Sem dados para o filtro atual'}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ ...paperSx, height: '100%', minHeight: 120 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
              <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: `${corPrincipal}20`, color: corPrincipal, flexShrink: 0 }}>
                <FundProjectionScreenOutlined style={{ fontSize: 26 }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} letterSpacing={0.8}>
                  MAIOR VOLUME
                </Typography>
                <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mt: 0.5 }}>
                  {sellerName(topByVolume)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {topByVolume ? formatVolumeLitros(topByVolume.soldVolume) : 'Sem dados para o filtro atual'}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ ...paperSx, height: '100%', minHeight: 120 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
              <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: `${theme.palette.warning.main}20`, color: theme.palette.warning.main, flexShrink: 0 }}>
                <TeamOutlined style={{ fontSize: 26 }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} letterSpacing={0.8}>
                  MAIS CLIENTES ATIVOS
                </Typography>
                <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mt: 0.5 }}>
                  {sellerName(topByCustomers)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {topByCustomers ? `${topByCustomers.activeCustomers} clientes` : 'Sem dados para o filtro atual'}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Paper elevation={0} sx={{ ...paperSx, mb: 2 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end' }}>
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

          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 700 }}>
              Região
            </Typography>
            <ToggleButtonGroup
              value={regiao}
              exclusive
              onChange={(_, value) => value && setRegiao(value)}
              size="small"
              sx={{
                '& .MuiToggleButton-root': {
                  borderColor: 'divider',
                  color: 'text.primary',
                  '&.Mui-selected': { backgroundColor: corPrincipal, color: '#fff', borderColor: corPrincipal }
                }
              }}
            >
              {REGIOES.map((region) => (
                <ToggleButton key={region} value={region}>
                  {region}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          <Box sx={{ borderLeft: 1, borderColor: 'divider', pl: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 700 }}>
              Período
            </Typography>
            <ToggleButtonGroup
              value={periodo}
              exclusive
              onChange={(_, value) => value && setPeriodo(value)}
              size="small"
              sx={{
                '& .MuiToggleButton-root': {
                  borderColor: 'divider',
                  color: 'text.primary',
                  '&.Mui-selected': { backgroundColor: corPrincipal, color: '#fff', borderColor: corPrincipal }
                }
              }}
            >
              {PERIODOS.map((period) => (
                <ToggleButton key={period.value} value={period.value}>
                  {period.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          <Box sx={{ flex: 1, minWidth: 260 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar vendedor..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              sx={{ maxWidth: 480, '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: corPrincipal } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined style={{ color: theme.palette.text.secondary, fontSize: 18 }} />
                  </InputAdornment>
                )
              }}
            />
          </Box>
        </Box>
        {isLoading && <LinearProgress sx={{ mt: 2 }} />}
        {error && (
          <Typography variant="body2" color="error" sx={{ mt: 2 }}>
            Erro ao carregar performance de vendedores.
          </Typography>
        )}
      </Paper>

      <Paper elevation={0} sx={{ ...paperSx }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 1, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="subtitle1" fontWeight={700} color="text.primary">
              Performance por vendedor
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {displayRows.length} vendedor{displayRows.length === 1 ? '' : 'es'} • ordenado por volume
            </Typography>
          </Box>
          <ToggleButtonGroup
            value={topFilters}
            onChange={(_, value) => setTopFilters(value)}
            size="small"
            sx={{
              '& .MuiToggleButton-root': { borderColor: 'divider' }
            }}
          >
            <ToggleButton
              value="margin"
              sx={{
                fontWeight: 800,
                ...(topFilters.includes('margin') && { bgcolor: `${theme.palette.success.main}15`, color: theme.palette.success.main })
              }}
            >
              Top Margem
            </ToggleButton>
            <ToggleButton
              value="volume"
              sx={{
                fontWeight: 800,
                ...(topFilters.includes('volume') && { bgcolor: `${corPrincipal}15`, color: corPrincipal })
              }}
            >
              Top Volume
            </ToggleButton>
            <ToggleButton
              value="customers"
              sx={{
                fontWeight: 800,
                ...(topFilters.includes('customers') && { bgcolor: `${theme.palette.warning.main}15`, color: theme.palette.warning.main })
              }}
            >
              Top Clientes
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Vendedor</TableCell>
                <TableCell>Região</TableCell>
                <TableCell align="right">Volume</TableCell>
                <TableCell align="right">Receita</TableCell>
                <TableCell align="right">Margem</TableCell>
                <TableCell align="right">Clientes</TableCell>
                <TableCell align="right">Negociações</TableCell>
                <TableCell>Indicadores</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!isLoading && displayRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      Nenhum vendedor encontrado para o filtro atual.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                displayRows.map((row) => {
                  const isTopMargin = winners.margin === row.sellerId;
                  const isTopVolume = winners.volume === row.sellerId;
                  const isTopCustomers = winners.customers === row.sellerId;
                  return (
                    <TableRow key={`${row.sellerId}-${row.region}`} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {row.sellerName}
                        </Typography>
                      </TableCell>
                      <TableCell>{row.region || '—'}</TableCell>
                      <TableCell align="right">{formatVolumeLitros(row.soldVolume)}</TableCell>
                      <TableCell align="right">{row.netRevenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={700} color={isTopMargin ? theme.palette.success.main : 'text.primary'}>
                          {formatPercent(row.contributionMarginPercent)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight={700} color={isTopCustomers ? theme.palette.warning.main : 'text.primary'}>
                          {row.activeCustomers}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">{row.negotiationsCount.toLocaleString('pt-BR')}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {isTopMargin && (
                            <Chip
                              size="small"
                              label="Top Margem"
                              sx={{ bgcolor: `${theme.palette.success.main}15`, color: theme.palette.success.main, fontWeight: 700 }}
                            />
                          )}
                          {isTopVolume && (
                            <Chip size="small" label="Top Volume" sx={{ bgcolor: `${corPrincipal}15`, color: corPrincipal, fontWeight: 700 }} />
                          )}
                          {isTopCustomers && (
                            <Chip
                              size="small"
                              label="Top Clientes"
                              sx={{ bgcolor: `${theme.palette.warning.main}15`, color: theme.palette.warning.main, fontWeight: 700 }}
                            />
                          )}
                          {!isTopMargin && !isTopVolume && !isTopCustomers && (
                            <Typography variant="body2" color="text.secondary">
                              —
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
