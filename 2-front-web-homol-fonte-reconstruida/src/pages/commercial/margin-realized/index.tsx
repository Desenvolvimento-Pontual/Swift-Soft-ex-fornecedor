import { useMemo, useState } from 'react';
import useSWR from 'swr';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import {
  getMarginRealizedByCustomer,
  getMarginRealizedByProduct,
  getMarginRealizedByUf,
  getMarginRealizedSummary,
  getMarginRealizedTimeseries,
  type MarginRealizedTimeseriesInterval
} from 'api/marginRealized';

const PERIOD_OPTIONS = [
  { days: 30, label: 'Últimos 30 dias' },
  { days: 60, label: 'Últimos 60 dias' },
  { days: 90, label: 'Últimos 90 dias' },
  { days: 180, label: 'Últimos 180 dias' }
];

function brl(v?: number | null) {
  if (v == null) return '—';
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
function pct(v?: number | null) {
  if (v == null) return '—';
  return `${v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
}
function liters(v?: number | null) {
  if (v == null) return '—';
  return `${v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })} L`;
}

export default function MarginRealizedPage() {
  const [days, setDays] = useState(30);
  const [tab, setTab] = useState<'customer' | 'product' | 'uf' | 'time'>('customer');
  const [interval, setInterval] = useState<MarginRealizedTimeseriesInterval>('month');

  const since = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }, [days]);

  const { data: summary, isLoading: loadingSummary } = useSWR(['margin-realized-summary', since], () =>
    getMarginRealizedSummary({ since })
  );
  const { data: byCustomer } = useSWR(
    tab === 'customer' ? ['margin-realized-by-customer', since] : null,
    () => getMarginRealizedByCustomer({ since, limit: 50 })
  );
  const { data: byProduct } = useSWR(
    tab === 'product' ? ['margin-realized-by-product', since] : null,
    () => getMarginRealizedByProduct({ since })
  );
  const { data: byUf } = useSWR(tab === 'uf' ? ['margin-realized-by-uf', since] : null, () => getMarginRealizedByUf({ since }));
  const { data: timeseries } = useSWR(
    tab === 'time' ? ['margin-realized-timeseries', since, interval] : null,
    () => getMarginRealizedTimeseries({ since, interval })
  );

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={600}>
            Margem Realizada
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Margem efetiva das negociações concluídas — receita, impostos, custo e margem por dimensão.
          </Typography>
        </Box>
        <TextField select size="small" value={days} onChange={(e) => setDays(Number(e.target.value))} sx={{ minWidth: 200 }}>
          {PERIOD_OPTIONS.map((o) => (
            <MenuItem key={o.days} value={o.days}>
              {o.label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {loadingSummary && <LinearProgress sx={{ mb: 2 }} />}

      {summary && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: 'Receita', value: brl(summary.totals.revenueBrl), delta: summary.deltas.revenueBrlPct },
            { label: 'Impostos', value: brl(summary.totals.taxesBrl) },
            {
              label: 'Margem bruta',
              value: brl(summary.totals.grossMarginBrl),
              sub: pct(summary.totals.grossMarginPct),
              delta: summary.deltas.grossMarginBrlPct
            },
            {
              label: 'Margem líquida',
              value: brl(summary.totals.netMarginBrl),
              sub: pct(summary.totals.netMarginPct),
              delta: summary.deltas.netMarginBrlPct
            }
          ].map((item) => (
            <Grid key={item.label} size={{ xs: 12, sm: 6, md: 3 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    {item.label}
                  </Typography>
                  <Typography variant="h5" fontWeight={700}>
                    {item.value}
                  </Typography>
                  {item.sub && (
                    <Typography variant="body2" color="text.secondary">
                      {item.sub}
                    </Typography>
                  )}
                  {item.delta != null && (
                    <Typography variant="caption" color={item.delta >= 0 ? 'success.main' : 'error.main'}>
                      {item.delta > 0 ? '+' : ''}
                      {item.delta.toFixed(2)}% vs período anterior
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
          {summary.totals.withCostCount < summary.totals.concludedCount && (
            <Grid size={{ xs: 12 }}>
              <Alert severity="info">
                Margem líquida calculada apenas sobre {summary.totals.withCostCount} de {summary.totals.concludedCount}{' '}
                negociações concluídas (as outras não tinham custo unitário preenchido).
              </Alert>
            </Grid>
          )}
        </Grid>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab value="customer" label="Por cliente" />
        <Tab value="product" label="Por produto" />
        <Tab value="uf" label="Por UF" />
        <Tab value="time" label="Série temporal" />
      </Tabs>

      {tab === 'customer' && (
        <Card variant="outlined">
          <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Cliente</TableCell>
                  <TableCell align="right">Receita</TableCell>
                  <TableCell align="right">Margem bruta</TableCell>
                  <TableCell align="right">Margem %</TableCell>
                  <TableCell align="right">Vendas</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(byCustomer ?? []).map((row) => (
                  <TableRow key={row.customerId} hover>
                    <TableCell>{row.customerName}</TableCell>
                    <TableCell align="right">{brl(row.totals.revenueBrl)}</TableCell>
                    <TableCell align="right">{brl(row.totals.grossMarginBrl)}</TableCell>
                    <TableCell align="right">{pct(row.totals.grossMarginPct)}</TableCell>
                    <TableCell align="right">{row.totals.concludedCount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === 'product' && (
        <Card variant="outlined">
          <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Produto</TableCell>
                  <TableCell>Categoria</TableCell>
                  <TableCell align="right">Receita</TableCell>
                  <TableCell align="right">Volume</TableCell>
                  <TableCell align="right">Margem bruta</TableCell>
                  <TableCell align="right">Margem %</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(byProduct ?? []).map((row, i) => (
                  <TableRow key={row.productId ?? `none-${i}`} hover>
                    <TableCell>{row.productName ?? '—'}</TableCell>
                    <TableCell>{row.category ?? '—'}</TableCell>
                    <TableCell align="right">{brl(row.totals.revenueBrl)}</TableCell>
                    <TableCell align="right">{liters(row.totals.volumeLiters)}</TableCell>
                    <TableCell align="right">{brl(row.totals.grossMarginBrl)}</TableCell>
                    <TableCell align="right">{pct(row.totals.grossMarginPct)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === 'uf' && (
        <Card variant="outlined">
          <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>UF</TableCell>
                  <TableCell align="right">Receita</TableCell>
                  <TableCell align="right">Margem bruta</TableCell>
                  <TableCell align="right">Margem %</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(byUf ?? []).map((row) => (
                  <TableRow key={row.uf} hover>
                    <TableCell>{row.uf}</TableCell>
                    <TableCell align="right">{brl(row.totals.revenueBrl)}</TableCell>
                    <TableCell align="right">{brl(row.totals.grossMarginBrl)}</TableCell>
                    <TableCell align="right">{pct(row.totals.grossMarginPct)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === 'time' && (
        <Card variant="outlined">
          <CardContent>
            <TextField
              size="small"
              select
              label="Agrupamento"
              value={interval}
              onChange={(e) => setInterval(e.target.value as MarginRealizedTimeseriesInterval)}
              sx={{ minWidth: 160, mb: 2 }}
            >
              <MenuItem value="day">Por dia</MenuItem>
              <MenuItem value="week">Por semana</MenuItem>
              <MenuItem value="month">Por mês</MenuItem>
            </TextField>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Período</TableCell>
                  <TableCell align="right">Receita</TableCell>
                  <TableCell align="right">Margem bruta</TableCell>
                  <TableCell align="right">Margem %</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(timeseries ?? []).map((row) => (
                  <TableRow key={row.bucket} hover>
                    <TableCell>{row.bucket}</TableCell>
                    <TableCell align="right">{brl(row.totals.revenueBrl)}</TableCell>
                    <TableCell align="right">{brl(row.totals.grossMarginBrl)}</TableCell>
                    <TableCell align="right">{pct(row.totals.grossMarginPct)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
